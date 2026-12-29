import test, { beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { CATALOG } from '../content/catalog.ts';
import type { Source, User } from '../src/lib/domain.ts';
import { closeDatabase, db } from '../src/server/db.ts';
import { initializeCatalog, saveSource, hash, readCatalog } from '../src/server/repository.ts';
import { createUser } from '../src/server/auth.ts';
import { AppError } from '../src/server/errors.ts';
import { conditionalSourceHeaders, sourceRetryAfter, withinSourceDeadline, safeFetch } from '../src/server/security.ts';
import { fetchSourceDocument, getPublicFreshness, getSourceHealth, getSourceRevisions, reviewSourceRevision, enqueueDueSources } from '../src/server/source-freshness.ts';
import { enqueue } from '../src/server/queue.ts';
import { processOneJob } from '../src/server/worker.ts';

let admin: User, user: User;
beforeEach(() => {
    closeDatabase(); delete process.env.VERCEL; delete process.env.EVERY_INCH_READONLY_DEMO;
    process.env.EVERY_INCH_DB_PATH = join(mkdtempSync(join(tmpdir(), 'every-inch-source-health-')), 'db.sqlite');
    initializeCatalog();
    admin = createUser('admin@source.test', 'Synthetic-password-123!', 'Test admin', 'admin');
    user = createUser('user@source.test', 'Synthetic-password-123!', 'Test user');
});
after(() => closeDatabase());
function source(id = 'allowed-source'): Source {
    const value: Source = { ...CATALOG.sources[0], id, name: '原创软件测试来源', url: `https://source.invalid/${id}`, allowHosts: ['source.invalid'], ingest: 'rss', licenseStatus: 'allowed', checkedAt: null, health: 'unknown' };
    saveSource(value, admin); return value;
}
const original = '原创软件测试用文本：会议记录中有一个待核对的行动项。不代表任何产品新功能。';
const revised = 'PRIVATE_REVISION_CANARY 原创软件测试用修订：会议记录增加负责人字段。未做真实产品验证。';

test('conditional headers are bounded and tied to the exact validated resource', () => {
    const url = 'https://source.invalid/article';
    const options = { validatorUrl: url, etag: 'W/"v1"', lastModified: 'Mon, 01 Jun 2026 00:00:00 GMT' };
    assert.deepEqual(conditionalSourceHeaders(url, options), { 'If-None-Match': 'W/"v1"' });
    assert.deepEqual(conditionalSourceHeaders('https://source.invalid/another', options), {});
    assert.deepEqual(conditionalSourceHeaders('https://other.invalid/article', options), {});
    assert.deepEqual(conditionalSourceHeaders(url, { validatorUrl: url, etag: '\r\nAuthorization: private' }), {});
    assert.deepEqual(conditionalSourceHeaders(url, { validatorUrl: url, etag: 'x'.repeat(513), lastModified: 'invalid' }), {});
    assert.deepEqual(conditionalSourceHeaders(url, { validatorUrl: url, lastModified: options.lastModified }), { 'If-Modified-Since': options.lastModified });
    assert.equal(sourceRetryAfter('9999999'), 86400);
    assert.equal(sourceRetryAfter('0'), 30);
    assert.equal(sourceRetryAfter('broken'), undefined);
    assert.equal(sourceRetryAfter('Mon, 01 Jun 2026 00:02:00 GMT', Date.parse('2026-06-01T00:00:00Z')), 120);
});

test('absolute source deadline bounds stalled DNS work and rejects expired redirect budgets before networking', async () => {
    await assert.rejects(() => withinSourceDeadline(new Promise<never>(() => {}), Date.now() + 5), (e: unknown) => e instanceof AppError && e.code === 'SOURCE_TIMEOUT');
    assert.equal(await withinSourceDeadline(Promise.resolve('ready'), Date.now() + 1000), 'ready');
    await assert.rejects(() => safeFetch('https://source.invalid/test', ['source.invalid'], {}, 1, Date.now() - 1), (e: unknown) => e instanceof AppError && e.code === 'SOURCE_TIMEOUT');
});

test('304 reuses the saved excerpt and preserves content-change time while recording a real successful check', async () => {
    const src = source();
    const first = await fetchSourceDocument(src, src.url, { fetcher: async () => ({ url: src.url, text: original, contentType: 'text/plain', status: 200, etag: '"v1"' }) });
    db().prepare('UPDATE source_fetch_cache SET last_success_at=?').run('2026-01-01T00:00:00.000Z');
    const second = await fetchSourceDocument(src, src.url, { fetcher: async (_url, _hosts, headers) => {
        assert.equal(headers?.etag, '"v1"'); assert.equal(headers?.validatorUrl, src.url);
        return { url: src.url, text: '', contentType: '', status: 304 };
    } });
    assert.equal(first.changed, true); assert.equal(second.changed, false); assert.equal(second.notModified, true);
    assert.equal(second.text, original); assert.equal(second.contentHash, hash(original));
    const health = getSourceHealth(admin).items.find(item => item.sourceId === src.id)!;
    assert.equal(health.status, 'unchanged'); assert.equal(health.lastChangeAt, first.checkedAt);
    assert.equal(health.lastSuccessAt, second.checkedAt);
    assert.equal(getPublicFreshness().health, 'healthy');
});

test('uncached or wrong-resource 304 never fabricates freshness or an empty valid source', async () => {
    const src = source();
    await assert.rejects(() => fetchSourceDocument(src, src.url, { fetcher: async () => ({ url: src.url, text: '', contentType: '', status: 304 }) }), (e: unknown) => e instanceof AppError && e.code === 'SOURCE_INVALID_304');
    assert.equal(getPublicFreshness().lastSuccessfulCheckAt, null);
    assert.equal(getPublicFreshness().health, 'unverified');
    db().prepare('UPDATE source_fetch_cache SET next_check_at=NULL').run();
    await fetchSourceDocument(src, src.url, { fetcher: async () => ({ url: src.url, text: original, contentType: 'text/plain', etag: '"v1"' }) });
    await assert.rejects(() => fetchSourceDocument(src, src.url, { fetcher: async () => ({ url: src.url + '/different', text: '', contentType: '', status: 304 }) }), /没有可用/);
    assert.equal(getSourceHealth(admin).items.find(item => item.sourceId === src.id)?.status, 'failed');
});

test('same normalized excerpt avoids a content change and a changed excerpt remains unpublished', async () => {
    const src = source();
    const first = await fetchSourceDocument(src, src.url, { fetcher: async () => ({ url: src.url, text: original, contentType: 'text/plain', etag: '"v1"' }) });
    const same = await fetchSourceDocument(src, src.url, { fetcher: async () => ({ url: src.url, text: `<p>${original}</p>`, contentType: 'text/html', etag: '"v2"' }) });
    assert.equal(same.changed, false);
    assert.equal(getSourceHealth(admin).items.find(item => item.sourceId === src.id)?.lastChangeAt, first.checkedAt);
    const changed = await fetchSourceDocument(src, src.url, { fetcher: async () => ({ url: src.url, text: revised, contentType: 'text/plain' }) });
    assert.equal(changed.changed, true);
    assert.equal(readCatalog().updates.some(item => item.sourceId === src.id), false);
    const publicBody = JSON.stringify(getPublicFreshness());
    for (const secret of ['PRIVATE_REVISION_CANARY', src.url, '"v2"', 'originalText', 'actorId']) assert.ok(!publicBody.includes(secret));
});

test('upstream failure keeps the last valid excerpt and freshness dates; cooldown makes no request', async () => {
    const src = source();
    await fetchSourceDocument(src, src.url, { fetcher: async () => ({ url: src.url, text: original, contentType: 'text/plain' }) });
    const before = db().prepare('SELECT * FROM source_fetch_cache').get()!;
    await assert.rejects(() => fetchSourceDocument(src, src.url, { fetcher: async () => { throw new AppError(429, 'SOURCE_UNAVAILABLE', 'Synthetic rate limit only', { retryAfterSeconds: 120 }); } }));
    const after = db().prepare('SELECT * FROM source_fetch_cache').get()!;
    assert.equal(after.original_text, original); assert.equal(after.last_success_at, before.last_success_at); assert.equal(after.last_change_at, before.last_change_at);
    assert.equal(after.status, 'failed'); assert.equal(after.consecutive_failures, 1);
    assert.ok(Date.parse(String(after.next_check_at)) >= Date.now() + 119000);
    let calls = 0;
    await assert.rejects(() => fetchSourceDocument(src, src.url, { fetcher: async () => { calls++; return { url: src.url, text: revised, contentType: 'text/plain' }; } }), (e: unknown) => e instanceof AppError && e.code === 'SOURCE_COOLDOWN');
    assert.equal(calls, 0); assert.equal(getPublicFreshness().health, 'degraded');
    assert.equal(db().prepare('SELECT consecutive_failures FROM source_fetch_cache').get()!.consecutive_failures, 1);
});

test('resource lease coalesces concurrent source checks and a lost worker cannot commit', async () => {
    const src = source(); let release!: () => void;
    const pending = new Promise<void>(resolve => { release = resolve; });
    const first = fetchSourceDocument(src, src.url, { fetcher: async () => { await pending; return { url: src.url, text: original, contentType: 'text/plain' }; } });
    await assert.rejects(() => fetchSourceDocument(src, src.url, { fetcher: async () => { throw new Error('Must not call'); } }), (e: unknown) => e instanceof AppError && e.code === 'SOURCE_BUSY');
    release(); await first;
    const second = source('lost-lease');
    await assert.rejects(() => fetchSourceDocument(second, second.url, { canCommit: () => false, fetcher: async () => ({ url: second.url, text: original, contentType: 'text/plain' }) }), (e: unknown) => e instanceof AppError && e.code === 'LEASE_LOST');
    assert.equal(db().prepare('SELECT source_id FROM source_fetch_cache WHERE source_id=?').get(second.id), undefined);
    assert.equal(db().prepare('SELECT source_id FROM source_fetch_locks WHERE source_id=?').get(second.id), undefined);
});

test('changed canonical content becomes an immutable reviewable revision without overwriting the old packet or spending AI again', async () => {
    const src = source(); let drafts = 0;
    const adapter = (text: string) => ({ fetchSource: async () => ({ url: src.url, text, contentType: 'text/plain', etag: '"v1"' }), aiEnabled: () => false, draft: async () => { drafts++; throw new Error('AI must not run'); } });
    enqueue('ingestion', 'live', { sourceId: src.id, url: src.url }, 'original-job', admin);
    await processOneJob('first', adapter(original));
    const first = db().prepare('SELECT * FROM source_items WHERE source_id=?').get(src.id)!;
    enqueue('ingestion', 'live', { sourceId: src.id, url: src.url }, 'changed-job', admin);
    await processOneJob('second', adapter(revised));
    assert.equal(db().prepare('SELECT body FROM source_items WHERE id=?').get(String(first.id))!.body, first.body);
    const revisions = getSourceRevisions(admin);
    assert.equal(revisions.total, 1); assert.equal(revisions.items[0].previousText, original); assert.equal(revisions.items[0].originalText, revised);
    assert.equal(revisions.items[0].priorSourceItemId, first.id);
    assert.throws(() => db().prepare('UPDATE source_fetch_revisions SET original_text=?').run('changed'), /immutable/);
    enqueue('ingestion', 'live', { sourceId: src.id, url: src.url }, 'unchanged-job', admin);
    await processOneJob('third', { ...adapter(''), fetchSource: async () => ({ url: src.url, text: '', contentType: '', status: 304 }) });
    assert.equal(getSourceRevisions(admin).total, 1); assert.equal(drafts, 0);
    assert.equal(readCatalog().updates.some(item => item.sourceId === src.id), false);
    const reviewed = reviewSourceRevision(admin, revisions.items[0].id, { decision: 'acknowledge', reason: '已查看修订，需要后续人工修改内容。', expectedVersion: 1 });
    assert.equal(reviewed.status, 'acknowledged'); assert.equal(reviewed.version, 2);
    assert.throws(() => reviewSourceRevision(admin, reviewed.id, { decision: 'dismiss', reason: '旧版本不能覆盖当前确认。', expectedVersion: 1 }), /已变化/);
    assert.equal(getSourceHealth(admin).pendingRevisionCount, 0);
    assert.equal(db().prepare('SELECT body FROM source_items WHERE id=?').get(String(first.id))!.body, first.body);
});

test('private source administration checks persisted roles and readonly writes remain blocked', async () => {
    const src = source();
    assert.throws(() => getSourceHealth(user), /权限/);
    assert.throws(() => getSourceRevisions({ ...user, role: 'admin' }), /权限/);
    assert.throws(() => enqueueDueSources({ ...user, role: 'admin' }), /权限/);
    process.env.EVERY_INCH_READONLY_DEMO = '1';
    await assert.rejects(() => fetchSourceDocument(src, src.url), (e: unknown) => e instanceof AppError && e.code === 'READ_ONLY_PREVIEW');
    assert.throws(() => reviewSourceRevision(admin, 'missing', { decision: 'dismiss', reason: '只读拒绝写入', expectedVersion: 1 }), (e: unknown) => e instanceof AppError && e.code === 'READ_ONLY_PREVIEW');
    delete process.env.EVERY_INCH_READONLY_DEMO;
});

test('coverage never calls the entire source pool healthy after just one successful URL', async () => {
    const first = source('first'), second = source('second');
    await fetchSourceDocument(first, first.url, { fetcher: async () => ({ url: first.url, text: original, contentType: 'text/plain' }) });
    let freshness = getPublicFreshness();
    assert.equal(freshness.monitoredSourceCount, 2); assert.equal(freshness.checkedSourceCount, 1);
    assert.equal(freshness.monitoredUrlCount, 2); assert.equal(freshness.checkedUrlCount, 1); assert.equal(freshness.health, 'stale');
    await fetchSourceDocument(second, second.url, { fetcher: async () => ({ url: second.url, text: original, contentType: 'text/plain' }) });
    assert.equal(getPublicFreshness().health, 'healthy');
    db().prepare('UPDATE source_fetch_cache SET last_success_at=? WHERE source_id=?').run('2026-01-01T00:00:00.000Z', first.id);
    freshness = getPublicFreshness();
    assert.equal(freshness.freshUrlCount, 1); assert.equal(freshness.health, 'stale');
});

test('manual due batch is bounded and skips active, fresh, disabled, manual and cooldown sources', async () => {
    const fresh = source('fresh'), cooldown = source('cooldown');
    await fetchSourceDocument(fresh, fresh.url, { fetcher: async () => ({ url: fresh.url, text: original, contentType: 'text/plain' }) });
    await assert.rejects(() => fetchSourceDocument(cooldown, cooldown.url, { fetcher: async () => { throw new AppError(503, 'SOURCE_UNAVAILABLE', 'Synthetic outage'); } }));
    for (let index = 0; index < 7; index++) source(`due-${index}`);
    const result = enqueueDueSources(admin, { limit: 3 });
    assert.equal(result.enqueued, 3); assert.equal(result.eligible, 7);
    const repeat = enqueueDueSources(admin, { limit: 3 });
    assert.equal(repeat.enqueued, 3); assert.equal(repeat.skippedActive, 3);
    const final = enqueueDueSources(admin, { limit: 3 });
    assert.equal(final.enqueued, 1); assert.equal(final.skippedActive, 6);
    const noMore = enqueueDueSources(admin, { limit: 5 });
    assert.equal(noMore.enqueued, 0); assert.equal(noMore.skippedActive, 7);
    assert.throws(() => enqueueDueSources(admin, { limit: 6 }));
    assert.ok(result.jobs.every(job => job.environment === 'live' && job.status === 'queued' && ![fresh.id, cooldown.id].includes(String(job.payload.sourceId))));
});

test('worker respects upstream Retry-After in the durable retry record without consuming immediate retries', async () => {
    const src = source();
    const job = enqueue('ingestion', 'live', { sourceId: src.id, url: src.url }, 'retry-delay-job', admin);
    const result = await processOneJob('retry-after-worker', { fetchSource: async () => { throw new AppError(429, 'SOURCE_UNAVAILABLE', 'Synthetic 120 second limit', { retryAfterSeconds: 120 }); }, aiEnabled: () => false });
    assert.equal(result?.status, 'queued'); assert.equal(result?.attempts, 1);
    const stored = db().prepare('SELECT retry_after FROM jobs WHERE id=?').get(job.id)!;
    assert.ok(Date.parse(String(stored.retry_after)) >= Date.now() + 119000);
    assert.equal(getPublicFreshness().lastSuccessfulCheckAt, null);
});

test('same-hour idempotent terminal job is not reported as a newly queued source check', () => {
    source('terminal-check');
    const first = enqueueDueSources(admin, { limit: 1 });
    assert.equal(first.enqueued, 1);
    db().prepare("UPDATE jobs SET status='failed' WHERE id=?").run(first.jobs[0].id);
    const repeat = enqueueDueSources(admin, { limit: 1 });
    assert.equal(repeat.enqueued, 0); assert.equal(repeat.skippedRecent, 1); assert.equal(repeat.jobs.length, 0);
});
