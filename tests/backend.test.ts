import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { CATALOG } from '../content/catalog.ts';
import type { EvaluationRun, User } from '../src/lib/domain.ts';
import { AppError } from '../src/server/errors.ts';
import { handleApi, boundedBody } from '../src/server/api.ts';
import { closeDatabase, db } from '../src/server/db.ts';
import { createUser } from '../src/server/auth.ts';
import { initializeCatalog, readCatalog } from '../src/server/repository.ts';
import { enqueue, claimJob, heartbeat, finishJob, failJob, getJob } from '../src/server/queue.ts';
import { processOneJob } from '../src/server/worker.ts';
import { scoreRun, summarizeCandidate, getEvaluationReport } from '../src/server/evaluation.ts';
import { createEvaluationJob, listRuns, manualResult, reviewRun } from '../src/server/execution.ts';
import { createAsset, publicAssetValid } from '../src/server/assets.ts';
import { checkedUrl, publicAddress } from '../src/server/security.ts';
const root = mkdtempSync(join(tmpdir(), 'every-inch-integration-'));
process.env.EVERY_INCH_DB_PATH = join(root, 'db.sqlite');
process.env.EVERY_INCH_ASSET_DIR = join(root, 'assets');
delete process.env.VERCEL;
delete process.env.EVERY_INCH_READONLY_DEMO;
let alice: User, bob: User, admin: User, aliceCookie = '', bobCookie = '', adminCookie = '';
const suite = CATALOG.suites[0];
function request(path: string, method = 'GET', payload?: unknown, cookie = '', headers: Record<string, string> = {}) { return new Request('http://localhost:3000/api/' + path, { method, headers: { ...(payload !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(method !== 'GET' ? { 'X-Every-Inch-CSRF': '1' } : {}), ...(cookie ? { cookie } : {}), ...headers }, ...(payload !== undefined ? { body: JSON.stringify(payload) } : {}) }); }
async function api(path: string, method = 'GET', payload?: unknown, cookie = '', headers: Record<string, string> = {}) { const response = await handleApi(request(path, method, payload, cookie, headers)); return { response, json: await response.json() as {
        data: ReturnType<typeof JSON.parse>;
        error?: {
            code: string;
        };
    } }; }
before(async () => { initializeCatalog(); alice = createUser('alice@unit.local', 'Strong-test-pass-123', 'Alice'); bob = createUser('bob@unit.local', 'Strong-test-pass-123', 'Bob'); admin = createUser('admin@unit.local', 'Strong-test-pass-123', 'Editor', 'admin'); for (const [email, set] of [['alice@unit.local', (c: string) => aliceCookie = c], ['bob@unit.local', (c: string) => bobCookie = c], ['admin@unit.local', (c: string) => adminCookie = c]] as const) {
    const result = await api('auth/login', 'POST', { email, password: 'Strong-test-pass-123' });
    assert.equal(result.response.status, 200);
    set(result.response.headers.get('set-cookie')!.split(';')[0]);
} });
after(() => { closeDatabase(); });
test('migrations persist published entities and frozen hashes', () => { assert.equal(readCatalog().methods.length, CATALOG.methods.length); const row = db().prepare('SELECT input_hash FROM eval_cases WHERE suite_id=? AND version=? AND id=?').get(suite.id, suite.version, suite.cases[0].id); assert.match(String(row?.input_hash), /^[a-f0-9]{64}$/); assert.throws(() => db().prepare('UPDATE eval_cases SET body=? WHERE suite_id=?').run('{}', suite.id), /immutable/); assert.throws(() => db().prepare('UPDATE eval_suite_versions SET body=? WHERE suite_id=?').run('{}', suite.id), /immutable/); });
test('cookie authentication, real owner isolation and role restrictions', async () => { assert.notEqual(alice.id, bob.id); const me = await api('auth/session', 'GET', undefined, aliceCookie); assert.equal(me.json.data.user.id, alice.id); const saved = await api('me/saved', 'POST', { methodId: CATALOG.methods[0].id }, aliceCookie); assert.equal(saved.response.status, 201); assert.equal((await api('me/saved', 'GET', undefined, bobCookie)).json.data.length, 0); const create = await api('me/trials', 'POST', { methodId: CATALOG.methods[0].id, conditions: 'Synthetic public test only' }, aliceCookie, { 'Idempotency-Key': 'trial-once' }); assert.equal(create.response.status, 201); const repeat = await api('me/trials', 'POST', { methodId: CATALOG.methods[0].id, conditions: 'Synthetic public test only' }, aliceCookie, { 'Idempotency-Key': 'trial-once' }); assert.equal(repeat.json.data.id, create.json.data.id); assert.equal((await api('me/trials/' + create.json.data.id, 'GET', undefined, bobCookie)).response.status, 404); assert.equal((await api('me/trials/' + create.json.data.id, 'PATCH', { result: 'intrusion', expectedUpdatedAt: create.json.data.updatedAt }, bobCookie)).response.status, 404); assert.equal((await api('admin/overview', 'GET', undefined, bobCookie)).response.status, 403); assert.equal((await api('me/saved')).response.status, 401); const first = await api('me/trials/' + create.json.data.id, 'PATCH', { status: 'in_progress', expectedUpdatedAt: create.json.data.updatedAt }, aliceCookie); assert.equal(first.response.status, 200); assert.equal((await api('me/trials/' + create.json.data.id, 'PATCH', { result: 'old version', expectedUpdatedAt: create.json.data.updatedAt }, aliceCookie)).response.status, 409); assert.match((await handleApi(request('auth/login', 'POST', { email: 'bob@unit.local', password: 'Strong-test-pass-123' }))).headers.get('set-cookie')!, /HttpOnly; SameSite=Lax/); });
test('public API respects privacy, time and verification constraints without widening unknown conditions', async () => {
    const filtered = await api('methods?privacy=local&max_minutes=20&verification=unverified');
    assert.equal(filtered.response.status, 200);
    for (const method of filtered.json.data.items) {
        assert.equal(method.privacy, 'local');
        assert.equal(method.verification, 'unverified');
        assert.ok(CATALOG.tasks.find(t => t.id === method.taskId)!.minutes <= 20);
    }
    assert.equal((await api('methods?privacy=secret-invalid')).response.status, 400);
    assert.equal((await api('methods?max_minutes=-10')).response.status, 400);
});
test('cross-site CSRF and unbounded/chunked input are rejected', async () => { const cross = await api('me/saved', 'POST', { methodId: CATALOG.methods[0].id }, aliceCookie, { Origin: 'https://attacker.invalid' }); assert.equal(cross.response.status, 403); const stream = new ReadableStream<Uint8Array>({ start(c) { c.enqueue(new Uint8Array(100)); c.enqueue(new Uint8Array(100)); c.close(); } }); const req = new Request('http://localhost:3000', { method: 'POST', body: stream, duplex: 'half' } as RequestInit); await assert.rejects(() => boundedBody(req, 150), /超过限制/); });
test('SSRF validates hosts, IP ranges, redirects and canonical parameters', () => { for (const ip of ['127.0.0.1', '10.1.2.3', '172.20.1.1', '169.254.169.254', '192.168.1.1', '::1', '0:0:0:0:0:0:0:1', 'febf::1', 'fe90::1', '::ffff:127.0.0.1'])
    assert.equal(publicAddress(ip), false, ip); assert.equal(publicAddress('8.8.8.8'), true); assert.equal(publicAddress('2606:4700:4700::1111'), true); assert.throws(() => checkedUrl('https://127.0.0.1/a', ['127.0.0.1'])); assert.throws(() => checkedUrl('https://user:password@example.com', ['example.com'])); assert.throws(() => checkedUrl('https://example.com:444/a', ['example.com'])); assert.equal(checkedUrl('https://example.com/a?utm_source=x&version=2#x', ['example.com']).href, 'https://example.com/a?version=2'); });
function run(patch: Partial<EvaluationRun> = {}): EvaluationRun { return { id: 'sample', suiteId: suite.id, suiteVersion: suite.version, candidateId: suite.candidates[0].id, caseId: suite.cases[0].id, repetition: 1, environment: 'live', origin: 'first_party_test', executionMode: 'manual', executionStatus: 'succeeded', gateStatus: 'pass', reviewStatus: 'confirmed', gates: Object.fromEntries(suite.gates.map(g => [g.id, 'pass'])), scores: Object.fromEntries(suite.dimensions.map(d => [d.id, { value: 5, evidence: 'A fixed positive assertion used only for pure scoring tests.' }])), output: 'Synthetic test fixture', failure: null, startedAt: new Date().toISOString(), endedAt: new Date().toISOString(), elapsedMs: 1, humanMinutes: null, cost: 0, currency: 'USD', evidenceIds: ['test-only'], operatorId: admin.id, reviewerId: admin.id, reviewReason: 'Software unit test only', ...patch }; }
test('scoring hard gates, missing dimensions, pending review and failed execution cannot become winners', () => { assert.equal(scoreRun(suite, run()).score, 100); assert.equal(scoreRun(suite, run({ gateStatus: 'fail' })).score, null); assert.equal(scoreRun(suite, run({ reviewStatus: 'pending' })).score, null); assert.equal(scoreRun(suite, run({ executionStatus: 'failed' })).score, null); assert.equal(scoreRun(suite, run({ suiteVersion: suite.version + 1 })).score, null); const scores = { ...run().scores, [suite.dimensions[0].id]: { value: null, evidence: '' } }; assert.equal(scoreRun(suite, run({ scores })).score, null); assert.throws(() => scoreRun({ ...suite, dimensions: [{ ...suite.dimensions[0], weight: 99 }] }, run()), /100/); const repeated = [1, 2, 3].map(repetition => run({ id: 'r' + repetition, repetition })); const summary = summarizeCandidate(suite, suite.candidates[0].id, repeated); assert.equal(summary.uniqueCases, 1); assert.equal(summary.totalScore, null); });
test('queue deduplicates requests, fences expired leases and recovers after process stop', () => { const key = 'queue-' + Date.now(), job = enqueue('ingestion', 'fixture', { sourceId: CATALOG.sources[0].id, url: CATALOG.sources[0].url }, key, admin); assert.equal(enqueue('ingestion', 'fixture', job.payload, key, admin).id, job.id); assert.throws(() => enqueue('ingestion', 'fixture', { different: true }, key, admin), /幂等键/); const old = claimJob('old-worker', 10, Date.now() - 100)!; assert.equal(old.job.id, job.id); assert.equal(heartbeat(job.id, old.token), false); assert.throws(() => finishJob(job.id, old.token, 'succeeded'), /租约/); const recovered = claimJob('new-worker')!; assert.equal(recovered.job.id, job.id); assert.notEqual(recovered.token, old.token); assert.throws(() => finishJob(job.id, old.token, 'succeeded'), /租约/); finishJob(job.id, recovered.token, 'succeeded'); assert.equal(getJob(job.id)?.attempts, 2); });
test('separate worker processes cannot claim the same persisted lease, and finite retries stop', () => { const job = enqueue('ingestion', 'fixture', { process: 'durable' }, 'two-process-lease', admin); const script = `import {claimJob} from './src/server/queue.ts';console.log(JSON.stringify(claimJob('subprocess',30000)));`; const first = spawnSync(process.execPath, ['--experimental-strip-types', '--input-type=module', '-e', script], { cwd: process.cwd(), env: process.env, encoding: 'utf8' }); assert.equal(first.status, 0, first.stderr); assert.equal(JSON.parse(first.stdout).job.id, job.id); const second = spawnSync(process.execPath, ['--experimental-strip-types', '--input-type=module', '-e', script], { cwd: process.cwd(), env: process.env, encoding: 'utf8' }); assert.equal(second.status, 0, second.stderr); assert.equal(JSON.parse(second.stdout), null); db().prepare('UPDATE jobs SET lease_until=? WHERE id=?').run(new Date(Date.now() - 100).toISOString(), job.id); const recovered = claimJob('after-restart')!; assert.equal(recovered.job.id, job.id); failJob(job.id, recovered.token, 'network-temporary', true); assert.equal(getJob(job.id)?.status, 'queued'); assert.equal(claimJob('too-soon'), null); db().prepare('UPDATE jobs SET retry_after=? WHERE id=?').run(new Date(Date.now() - 100).toISOString(), job.id); const last = claimJob('last-attempt')!; failJob(job.id, last.token, 'permanent-permission-failure', false); assert.equal(getJob(job.id)?.status, 'failed'); assert.equal(claimJob('no-infinite-retry'), null); });
test('worker fixture creates pending demo runs, blocks origin escalation and requires evidence review', async () => { const job = createEvaluationJob(admin, { suiteId: suite.id, candidateIds: [suite.candidates[0].id], caseIds: [suite.cases[0].id], repetitions: 1, environment: 'fixture', mode: 'manual', idempotencyKey: 'fixture-run' }); await processOneJob('fixture-worker'); assert.equal(getJob(job.id)?.status, 'waiting_review'); const record = listRuns().find(r => r.candidateId === suite.candidates[0].id)!; assert.equal(record.origin, 'demo_fixture');
    assert.equal(getEvaluationReport(suite.id,'fixture').candidates.find(c=>c.candidateId===record.candidateId)?.reason,'awaiting_review');
    assert.equal(getEvaluationReport(suite.id,'fixture').runs.length,0); assert.equal(getEvaluationReport(suite.id).runs.length, 0); assert.throws(() => reviewRun(admin, record.id, 'confirmed', 'Evidence missing test'), /真实输出|证据/); const asset = createAsset(admin, new TextEncoder().encode('Synthetic fixture only. Not a real product test.'), { filename: 'fixture.txt', mime: 'text/plain', environment: 'fixture', origin: 'demo_fixture', license: 'Original software-test fixture, permitted for public demo', redacted: true }); const full = run(); manualResult(admin, { runId: record.id, output: '演示输出，非真实评测', gates: full.gates, scores: full.scores, evidenceIds: [asset.id], elapsedMs: 5, humanMinutes: null, cost: 0, failure: null }); reviewRun(admin, record.id, 'confirmed', 'Software fixture review only; not a real product verdict', true); assert.equal(getEvaluationReport(suite.id).runs.length, 0); assert.equal(getEvaluationReport(suite.id, 'fixture').runs.length, 1); const live = createEvaluationJob(admin, { suiteId: suite.id, candidateIds: [suite.candidates[0].id], caseIds: [suite.cases[0].id], repetitions: 1, environment: 'live', mode: 'manual', idempotencyKey: 'live-review' }); await processOneJob('live-worker'); const liveRun = listRuns().find(r => r.environment === 'live')!; const vendor = createAsset(admin, new TextEncoder().encode('Vendor statement, not our execution.'), { filename: 'vendor.txt', mime: 'text/plain', environment: 'live', origin: 'vendor_claim', license: 'Synthetic unit-test claim, permitted for test', redacted: true }); assert.throws(() => manualResult(admin, { runId: liveRun.id, output: 'Do not promote vendor evidence', gates: full.gates, scores: full.scores, evidenceIds: [vendor.id], elapsedMs: 1, humanMinutes: null, cost: 0, failure: null }), /厂商声明/); assert.equal(getJob(live.id)?.status, 'waiting_review'); const row = db().prepare('SELECT path FROM evidence_assets WHERE id=?').get(asset.id)!; assert.equal(publicAssetValid(asset.id), true); writeFileSync(String(row.path), 'tampered'); assert.equal(publicAssetValid(asset.id), false); assert.equal(getEvaluationReport(suite.id, 'fixture').runs.length, 0); writeFileSync(String(row.path), 'Synthetic fixture only. Not a real product test.'); });
test('content publication needs review and version guard, prior valid content survives draft edits', async () => { const source = CATALOG.sources[0], task = CATALOG.tasks[0], item = { id: 'test-editor-update', slug: 'test-editor-update', title: '会议输出增加逐条核对步骤', summary: '仅用于编辑发布状态机测试的原创记录，不表示产品新功能。', sourceId: source.id, sourceUrl: source.url, taskIds: [task.id], productIds: [], changes: '原创软件流程检查', steps: ['检查原文，保留未验证状态'], limitations: ['本条是软件测试，不是产品评测'], verification: 'unverified', status: 'draft' }; let result = await api('admin/content', 'POST', item, adminCookie); assert.equal(result.response.status, 200); let version = result.json.data.version; assert.equal((await api('admin/content', 'POST', { ...item, status: 'published', expectedVersion: version }, adminCookie)).response.status, 409); result = await api('admin/content', 'POST', { ...item, status: 'needs_review', expectedVersion: version }, adminCookie); version = result.json.data.version; result = await api('admin/content', 'POST', { ...item, status: 'published', expectedVersion: version }, adminCookie); version = result.json.data.version; assert.equal(result.response.status, 200); await api('admin/content', 'POST', { ...item, title: '草稿修改不覆盖有效发布', status: 'draft', expectedVersion: version }, adminCookie); assert.equal(readCatalog().updates.find(u => u.id === item.id)?.title, item.title); assert.equal((await api('admin/content', 'POST', { ...item, expectedVersion: version }, adminCookie)).response.status, 409); });
test('backup and restore rebind private evidence paths on a clean destination', () => { const destination = join(root, 'backup'); const backup = spawnSync(process.execPath, ['--experimental-strip-types', 'scripts/backup.ts', destination], { cwd: process.cwd(), env: process.env, encoding: 'utf8' }); assert.equal(backup.status, 0, backup.stderr); const beforeManifest=readFileSync(join(destination, 'manifest.json'),'utf8'); const repeatedBackup=spawnSync(process.execPath,['--experimental-strip-types','scripts/backup.ts',destination],{cwd:process.cwd(),env:process.env,encoding:'utf8'}); assert.notEqual(repeatedBackup.status,0); assert.equal(readFileSync(join(destination,'manifest.json'),'utf8'),beforeManifest); const restoredPath = join(root, 'restored/db.sqlite'), assets = join(root, 'restored/evidence'); const restore = spawnSync(process.execPath, ['--experimental-strip-types', 'scripts/restore.ts', destination], { cwd: process.cwd(), env: { ...process.env, EVERY_INCH_DB_PATH: restoredPath, EVERY_INCH_ASSET_DIR: assets }, encoding: 'utf8' }); assert.equal(restore.status, 0, restore.stderr); const check = spawnSync(process.execPath, ['--input-type=module', '-e', `import {DatabaseSync} from 'node:sqlite'; const d=new DatabaseSync(${JSON.stringify(restoredPath)});const a=d.prepare('select path from evidence_assets limit 1').get();console.log(a.path);d.close();`], { encoding: 'utf8' }); assert.equal(check.status, 0, check.stderr); assert.ok(check.stdout.trim().startsWith(assets)); assert.equal(JSON.parse(readFileSync(join(destination, 'manifest.json'), 'utf8')).schema, 1); });
test('read-only serverless preview explicitly rejects authenticated writes', async () => { process.env.EVERY_INCH_READONLY_DEMO = '1'; closeDatabase(); const response = await api('me/trials', 'POST', { methodId: CATALOG.methods[0].id }, aliceCookie); assert.equal(response.response.status, 503); assert.equal(response.json.error?.code, 'READ_ONLY_PREVIEW'); const session = await api('auth/session'); assert.equal(session.json.data.readOnly, true); delete process.env.EVERY_INCH_READONLY_DEMO; closeDatabase(); });

test('content source attribution requires the registered host and preserves semantic query parameters', async () => {
    const source = CATALOG.sources[0], task = CATALOG.tasks[0];
    const base = {id:'test-source-host-binding',slug:'test-source-host-binding',title:'来源归因校验的原创软件测试',summary:'登记信源不能用于给无关域名背书。',sourceId:source.id,sourceUrl:source.url,taskIds:[task.id],productIds:[],changes:'来源域名绑定测试',steps:['检查登记域名和原始页面链接'],limitations:['仅测试软件规则，非产品更新'],verification:'unverified',status:'draft'};
    const foreign = await api('admin/content','POST',{...base,sourceUrl:'https://unrelated.invalid/article'},adminCookie);
    assert.equal(foreign.response.status,403);
    assert.equal(foreign.json.error?.code,'HOST_NOT_ALLOWED');
    const url = new URL(source.url);
    url.searchParams.set('utm_source','test');
    url.searchParams.set('version','2');
    url.hash='source-section';
    const saved=await api('admin/content','POST',{...base,sourceUrl:url.href},adminCookie);
    assert.equal(saved.response.status,200);
    const canonical=new URL(saved.json.data.sourceUrl);
    assert.equal(canonical.searchParams.has('utm_source'),false);
    assert.equal(canonical.searchParams.get('version'),'2');
    assert.equal(canonical.hash,'');
    assert.equal(canonical.hostname,new URL(source.url).hostname);
    assert.equal(readCatalog().updates.some(u=>u.id===base.id),false);
});

test('admin runs bind the displayed protocol version and overview retains frozen history', async () => {
    const input={suiteId:suite.id,suiteVersion:suite.version+1,candidateIds:[suite.candidates[0].id],caseIds:[suite.cases[0].id],repetitions:1,environment:'fixture',mode:'manual',idempotencyKey:'wrong-visible-protocol'};
    const stale=await api('admin/eval-runs','POST',input,adminCookie);
    assert.equal(stale.response.status,409);
    assert.equal(stale.json.error?.code,'PROTOCOL_VERSION_CONFLICT');
    const overview=await api('admin/overview','GET',undefined,adminCookie);
    assert.ok(overview.json.data.suiteVersions.some((version: {id:string;version:number})=>version.id===suite.id&&version.version===suite.version));
});
test('AI failure retains the fetched source packet and cannot publish or overwrite it', async () => {
    const source=CATALOG.sources[0],copy={...source,id:'test-allowed-worker-source',url:'https://worker-source.invalid/article',allowHosts:['worker-source.invalid'],ingest:'rss',licenseStatus:'allowed'};
    const saved=await api('admin/sources','POST',{source:copy},adminCookie);
    assert.equal(saved.response.status,200);
    const original='这是原创固定来源文本。会议行动项导出能力仍需独立核实，不能直接写成本站已实测。';
    const job=enqueue('ingestion','live',{sourceId:copy.id,url:copy.url},'ai-fails-after-fetch',admin);
    const result=await processOneJob('ai-failure-worker',{fetchSource:async()=>({url:copy.url,text:original,contentType:'text/plain'}),aiEnabled:()=>true,draft:async()=>{throw new AppError(502,'AI_PROVIDER_FAILED','Synthetic provider failure, no live request');}});
    assert.equal(result?.id,job.id);
    assert.equal(result?.status,'queued');
    const row=db().prepare('SELECT status,body FROM source_items WHERE canonical_url=?').get(copy.url)!;
    const packet=JSON.parse(String(row.body));
    assert.equal(row.status,'failed');
    assert.equal(packet.originalText,original);
    assert.equal(packet.ai,null);
    assert.deepEqual(packet.aiChecks,{screened:false,translated:false,titled:false});
    assert.equal(packet.aiError,'AI_PROVIDER_FAILED');
    assert.equal(readCatalog().updates.some(update=>update.sourceUrl===copy.url),false);
});
test('路径写成对象自带的名字，说找不到，不报错', async () => { for (const word of ['constructor', '__proto__', 'toString', 'hasOwnProperty']) assert.equal((await api(word)).response.status, 404, word); });
