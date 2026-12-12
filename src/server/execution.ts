import { randomUUID } from 'node:crypto';
import type { EvaluationRun, Job, User } from '../lib/domain.ts';
import { db, parse, transaction } from './db.ts';
import { assert } from './errors.ts';
import { audit, getSuite, hash, now, readCatalog } from './repository.ts';
import { getAsset } from './assets.ts';
import { enqueue } from './queue.ts';
import { validateWeights } from './evaluation.ts';
import { getPublications, recordOutputPublication } from './publication.ts';

/** Queue/list rows carry a bounded preview; opening a candidate loads its full review packet. */
function sourceItemPreview(raw: unknown) {
    const body = raw && typeof raw === 'object' ? raw as Record<string, unknown> : {};
    const ai = body.ai && typeof body.ai === 'object' ? body.ai as Record<string, unknown> : {};
    const draft = ai.draft && typeof ai.draft === 'object' ? ai.draft as Record<string, unknown> : {};
    const text = (value: unknown, max: number) => typeof value === 'string' ? value.slice(0, max) : '';
    return {
        environment: ['live', 'fixture'].includes(String(body.environment)) ? body.environment : 'unknown',
        requestedUrl: text(body.requestedUrl, 4000), note: text(body.note, 300),
        ai: typeof draft.title === 'string' && typeof draft.summary === 'string'
            ? { draft: { title: text(draft.title, 80), summary: text(draft.summary, 500), relevant: draft.relevant === true } }
            : null,
        previewOnly: true,
    };
}
export interface RunRequest {
    suiteId: string;
    suiteVersion?: number;
    candidateIds: string[];
    caseIds: string[];
    repetitions: number;
    environment: 'live' | 'fixture';
    mode: 'manual';
    idempotencyKey: string;
}
export function createEvaluationJob(actor: User, input: RunRequest) { const suite = getSuite(input.suiteId); assert(suite, 404, 'NOT_FOUND', '评测协议不存在。'); if(input.suiteVersion!==undefined)assert(input.suiteVersion===suite.version,409,'PROTOCOL_VERSION_CONFLICT','当前协议已更新，请刷新确认新协议后再创建运行。'); validateWeights(suite); assert(input.candidateIds.length >= 1 && input.candidateIds.length <= 4 && input.candidateIds.every(id => suite.candidates.some(c => c.id === id)), 422, 'INVALID_CANDIDATE', '请选该协议的一至四个参评对象。'); assert(input.caseIds.length >= 1 && input.caseIds.every(id => suite.cases.some(c => c.id === id)), 422, 'INVALID_CASE', '请选协议中的案例。'); assert(input.repetitions >= 1 && input.repetitions <= Math.min(3, suite.repetitions), 422, 'REPETITION_LIMIT', '重复次数超出冻结协议。'); assert(input.mode === 'manual', 422, 'ADAPTER_NOT_CONFIGURED', '首版支持手工评测向导；未配置自动产品适配器。'); return enqueue('evaluation', input.environment, { ...input, suiteVersion: suite.version, protocolHash: hash(suite) }, input.idempotencyKey, actor); }
export function initializeRuns(job: Job) { const input = job.payload as unknown as RunRequest & {
    suiteVersion: number;
    protocolHash: string;
}; const suite = getSuite(input.suiteId, input.suiteVersion); assert(suite && hash(suite) === input.protocolHash, 409, 'PROTOCOL_CHANGED', '冻结协议校验失败，未开始运行。'); const row = db().prepare('SELECT actor_id FROM jobs WHERE id=?').get(job.id); assert(row, 404, 'NOT_FOUND', '任务不存在。'); transaction(() => { for (const candidateId of input.candidateIds)
    for (const caseId of input.caseIds)
        for (let repetition = 1; repetition <= input.repetitions; repetition++) {
            const time = now();
            const run: EvaluationRun = { id: randomUUID(), suiteId: suite.id, suiteVersion: suite.version, candidateId, caseId, repetition, environment: job.environment, origin: job.environment === 'fixture' ? 'demo_fixture' : null, executionMode: 'manual', executionStatus: 'waiting_review', gateStatus: 'unknown', reviewStatus: 'pending', gates: Object.fromEntries(suite.gates.map(g => [g.id, 'unknown'])), scores: Object.fromEntries(suite.dimensions.map(d => [d.id, { value: null, evidence: '' }])), output: job.environment === 'fixture' ? `演示样例，非真实评测。\n\n${suite.cases.find(c => c.id === caseId)!.expected}` : '', failure: null, startedAt: time, endedAt: null, elapsedMs: null, humanMinutes: null, cost: null, currency: suite.currency, evidenceIds: [], operatorId: String(row.actor_id), reviewerId: null, reviewReason: null };
            db().prepare('INSERT OR IGNORE INTO eval_runs VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').run(run.id, job.id, run.suiteId, run.suiteVersion, candidateId, caseId, repetition, run.environment, run.origin, run.executionStatus, run.gateStatus, run.reviewStatus, JSON.stringify(run), time, time);
        } }); return listRuns().filter(r => db().prepare('SELECT id FROM eval_runs WHERE id=? AND job_id=?').get(r.id, job.id)); }
export function listRuns() { return db().prepare('SELECT body FROM eval_runs ORDER BY created_at DESC').all().map(r => parse<EvaluationRun>(r)!); }
export interface ManualResult {
    runId: string;
    output: string;
    gates: EvaluationRun['gates'];
    scores: EvaluationRun['scores'];
    evidenceIds: string[];
    elapsedMs: number | null;
    humanMinutes: number | null;
    cost: number | null;
    failure: string | null;
}
export function manualResult(actor: User, input: ManualResult) { const run = parse<EvaluationRun>(db().prepare('SELECT body FROM eval_runs WHERE id=?').get(input.runId)); assert(run, 404, 'NOT_FOUND', '运行记录不存在。'); assert(run.reviewStatus === 'pending', 409, 'RESULT_LOCKED', '已复核结果不可覆盖；请新建运行。'); assert(actor.role === 'admin' || run.operatorId === actor.id, 403, 'FORBIDDEN', '只能编辑自己的运行。'); const suite = getSuite(run.suiteId, run.suiteVersion)!; assert(input.output.length <= 100000, 413, 'OUTPUT_TOO_LARGE', '请上传较大输出文件，不要直接粘贴超过 10 万字的结果。'); assert(Object.keys(input.gates).every(id => suite.gates.some(g => g.id === id)), 422, 'UNKNOWN_GATE', '门槛不属于该协议。'); assert(Object.keys(input.scores).every(id => suite.dimensions.some(d => d.id === id)), 422, 'UNKNOWN_DIMENSION', '评分维度不属于该协议。'); for (const s of Object.values(input.scores))
    assert(s.value === null || (Number.isFinite(s.value) && s.value >= 0 && s.value <= 5 && s.evidence.trim().length >= 3), 422, 'SCORE_EVIDENCE_REQUIRED', '每个 0–5 分评分必须附有具体证据。'); for (const id of input.evidenceIds) {
    const asset = getAsset(id);
    assert(asset && (asset.ownerId === run.operatorId || actor.role === 'admin') && asset.environment === run.environment, 422, 'EVIDENCE_INVALID', '证据缺失、属于他人或环境不一致。');
} const origins = input.evidenceIds.map(id => getAsset(id)!.origin); assert(origins.every(origin => origin === (run.environment === 'fixture' ? 'demo_fixture' : 'first_party_test')), 422, 'EVIDENCE_ORIGIN_MISMATCH', '真实评测必须使用本站实际运行证据；厂商声明和第三方报告不能转为本站实测。'); const gates = Object.fromEntries(suite.gates.map(g => [g.id, input.gates[g.id] ?? 'unknown'])) as EvaluationRun['gates']; const gateStatus = Object.values(gates).includes('fail') ? 'fail' : Object.values(gates).every(v => v === 'pass') ? 'pass' : 'unknown'; const result: EvaluationRun = { ...run, ...input, id: run.id, gateStatus, origin: input.evidenceIds.length ? (run.environment === 'fixture' ? 'demo_fixture' : 'first_party_test') : null, executionStatus: input.failure ? 'failed' : 'succeeded', endedAt: now(), reviewStatus: 'pending', reviewReason: null, reviewerId: null }; delete (result as unknown as Record<string, unknown>).runId; db().prepare('UPDATE eval_runs SET origin=?,execution_status=?,gate_status=?,body=?,updated_at=? WHERE id=?').run(result.origin, result.executionStatus, result.gateStatus, JSON.stringify(result), now(), run.id); audit(actor.id, 'evaluation.record', 'run', run.id, null, { gateStatus, environment: run.environment }); return result; }
export function reviewRun(actor: User, id: string, decision: 'confirmed' | 'rejected', reason: string, outputRedacted?:boolean) {
    const run = parse<EvaluationRun>(db().prepare('SELECT body FROM eval_runs WHERE id=?').get(id));
    assert(run, 404, 'NOT_FOUND', '运行记录不存在。');
    assert(reason.trim().length >= 5, 422, 'REVIEW_REASON_REQUIRED', '请说明复核依据。');
    if (decision === 'confirmed') {
        assert(run.executionStatus === 'succeeded' || run.executionStatus === 'failed', 422, 'RUN_NOT_FINISHED', '请先记录真实输出或失败。');
        assert(run.origin === (run.environment === 'fixture' ? 'demo_fixture' : 'first_party_test'), 422, 'ORIGIN_UNCONFIRMED', '证据来源与评测环境不一致。');
        assert(run.evidenceIds.length > 0, 422, 'EVIDENCE_REQUIRED', '缺少原始证据，不能发布正式结论。');
        assert(run.gateStatus !== 'unknown', 422, 'GATES_PENDING', '硬门槛仍有未确认项。');
        for (const id of run.evidenceIds) {
            const asset = getAsset(id);
            assert(asset && !asset.deletedAt && asset.environment === run.environment && asset.origin === run.origin && asset.redacted && asset.license.trim().length >= 5, 422, 'PUBLICATION_BLOCKED', '证据需完成脱敏、授权说明且环境匹配。');
        }
        assert(outputRedacted===true,422,'OUTPUT_REDACTION_REQUIRED','请单独确认运行正文、失败记录、评分依据和复核理由均已脱敏且可公开；附件脱敏不能代替此项确认。');
    }
    const result = { ...run, reviewStatus: decision, reviewerId: actor.id, reviewReason: reason };
    transaction(() => { db().prepare('UPDATE eval_runs SET review_status=?,body=?,updated_at=? WHERE id=?').run(decision, JSON.stringify(result), now(), id);
        recordOutputPublication(actor,result,decision==='confirmed'&&outputRedacted===true);
        db().prepare('INSERT INTO reviews VALUES(?,?,?,?,?,?,?)').run(randomUUID(),run.id,actor.id,decision,reason,run.reviewStatus,now());
        if (decision === 'rejected') for (const assetId of run.evidenceIds) { const linked=db().prepare("SELECT count(*) n FROM eval_runs, json_each(eval_runs.body, '$.evidenceIds') evidence WHERE eval_runs.review_status='confirmed' AND evidence.value=?").get(assetId); if(Number(linked?.n)===0)db().prepare('UPDATE evidence_assets SET public=0 WHERE id=?').run(assetId); }
        if (decision === 'confirmed')
        for (const assetId of run.evidenceIds)
            db().prepare('UPDATE evidence_assets SET public=1 WHERE id=?').run(assetId); audit(actor.id, `evaluation.${decision}`, 'run', id, run.reviewStatus, decision); const jobRow = db().prepare('SELECT job_id FROM eval_runs WHERE id=?').get(id); if (jobRow) {
        const pending = db().prepare("SELECT count(*) n FROM eval_runs WHERE job_id=? AND review_status='pending'").get(String(jobRow.job_id));
        if (Number(pending?.n) === 0)
            db().prepare("UPDATE jobs SET status='succeeded',updated_at=? WHERE id=? AND status='waiting_review'").run(now(), String(jobRow.job_id));
    } });
    return result;
}
export function recordLocalRun(actor: User, input: RunRequest & {
    candidateId: string;
    caseId: string;
    repetition: number;
    output: string;
    gates: EvaluationRun['gates'];
    scores: EvaluationRun['scores'];
    evidenceAssetId: string;
    startedAt: string;
    endedAt: string;
    cost: number;
}) { const job = createEvaluationJob(actor, { suiteId: input.suiteId, candidateIds: input.candidateIds, caseIds: input.caseIds, repetitions: input.repetitions, environment: input.environment, mode: input.mode, idempotencyKey: input.idempotencyKey }); initializeRuns(job); db().prepare("UPDATE jobs SET status='waiting_review',updated_at=? WHERE id=? AND status='queued'").run(now(), job.id); const row = db().prepare('SELECT body FROM eval_runs WHERE job_id=? AND candidate_id=? AND case_id=? AND repetition=?').get(job.id, input.candidateId, input.caseId, input.repetition); const run = parse<EvaluationRun>(row)!; const value = manualResult(actor, { runId: run.id, output: input.output, gates: input.gates, scores: input.scores, evidenceIds: [input.evidenceAssetId], elapsedMs: Date.parse(input.endedAt) - Date.parse(input.startedAt), humanMinutes: null, cost: input.cost, failure: null }); const result = { ...value, startedAt: input.startedAt, endedAt: input.endedAt }; db().prepare('UPDATE eval_runs SET body=? WHERE id=?').run(JSON.stringify(result), run.id); return result; }
export function getOverview() { const catalog = readCatalog(); return { catalog, publications:getPublications(), sourceMetadata:Object.fromEntries(db().prepare('SELECT id,updated_at FROM sources').all().map(row=>[String(row.id),{updatedAt:String(row.updated_at)}])), suiteVersions:db().prepare('SELECT body FROM eval_suite_versions ORDER BY suite_id,version').all().map(r=>parse<import('../lib/domain.ts').EvaluationSuite>(r)!), reviews:db().prepare('SELECT id,run_id,reviewer_id,decision,reason,previous_status,created_at FROM reviews ORDER BY created_at DESC LIMIT 100').all(), jobs: db().prepare('SELECT * FROM jobs ORDER BY created_at DESC LIMIT 100').all().map(r => ({ id: r.id, kind: r.kind, environment: r.environment, status: r.status, payload: JSON.parse(String(r.payload)), attempts: Number(r.attempts), maxAttempts: Number(r.max_attempts), idempotencyKey: r.idempotency_key, leaseUntil: r.lease_until, cancelRequested: Boolean(r.cancel_requested), error: r.error, createdAt: r.created_at, updatedAt: r.updated_at })), runs: listRuns(), audit: db().prepare('SELECT id,actor_id,action,entity_type,entity_id,trace_id,created_at FROM audit_logs ORDER BY created_at DESC LIMIT 100').all(), sourceItems: db().prepare('SELECT id,source_id,canonical_url,status,body,created_at,updated_at FROM source_items ORDER BY updated_at DESC LIMIT 100').all().map(r => ({ ...r, body: sourceItemPreview(JSON.parse(String(r.body))) })), assets: db().prepare('SELECT id,environment,origin,filename,mime,sha256,size_bytes,public,redacted,license,created_at,deleted_at FROM evidence_assets ORDER BY created_at DESC LIMIT 100').all(), contentVersions: Object.fromEntries(db().prepare('SELECT id,version FROM content_items').all().map(r => [String(r.id), Number(r.version)])), contentDrafts: db().prepare("SELECT body,version,status FROM content_items WHERE status!='published' ORDER BY updated_at DESC").all().map(r => ({ ...JSON.parse(String(r.body)), version: Number(r.version), status: r.status })), entityDrafts: db().prepare("SELECT * FROM entity_revisions WHERE status='draft' ORDER BY created_at DESC").all().map(r => ({ ...r, body: JSON.parse(String(r.body)) })), entityVersions: Object.fromEntries(db().prepare('SELECT kind,entity_id,MAX(version) version FROM entity_revisions GROUP BY kind,entity_id').all().map(r => [`${r.kind}:${r.entity_id}`, Number(r.version)])) }; }
