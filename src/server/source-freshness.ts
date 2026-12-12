import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { Source, User } from '../lib/domain.ts';
import { db, transaction } from './db.ts';
import { AppError, assert } from './errors.ts';
import { audit, hash, initializeCatalog, now, requireWritable } from './repository.ts';
import { checkedUrl, conditionalSourceHeaders, readableText, safeFetch, type SourceFetchResponse } from './security.ts';
import { enqueue } from './queue.ts';

const DAY = 86400000;
const permitted = (source: Source) => source.active && source.ingest !== 'manual' && ['allowed', 'open', 'verified_open', 'permitted'].includes(source.licenseStatus);
const nullable = (value: unknown) => value == null ? null : String(value);
function editor(actor: User, write = false) {
    if (write) requireWritable();
    const user = db().prepare('SELECT role FROM users WHERE id=?').get(actor.id);
    assert(user && ['editor', 'admin'].includes(String(user.role)), 403, 'FORBIDDEN', '需要编辑或管理员权限。');
}
function rowFor(sourceId: string, url: string) {
    return db().prepare('SELECT * FROM source_fetch_cache WHERE source_id=? AND requested_url=?').get(sourceId, url);
}
function safeCode(error: unknown) {
    return error instanceof AppError && /^SOURCE_[A-Z0-9_]+$|^PRIVATE_ADDRESS$|^HOST_NOT_ALLOWED$|^UNSAFE_URL$|^TOO_MANY_REDIRECTS$/.test(error.code) ? error.code : 'SOURCE_DEPENDENCY_FAILURE';
}
function retrySeconds(error: unknown) {
    const value = error instanceof AppError && error.details && typeof error.details === 'object' && 'retryAfterSeconds' in error.details ? Number(error.details.retryAfterSeconds) : NaN;
    return Number.isFinite(value) ? Math.max(30, Math.min(86400, value)) : 0;
}

/** Internal worker service. It never publishes, invokes AI, or persists provider credentials. */
export async function fetchSourceDocument(source: Source, requestedUrl: string, options: {
    fetcher?: typeof safeFetch;
    canCommit?: () => boolean;
} = {}) {
    requireWritable();
    assert(permitted(source), 422, 'SOURCE_PERMISSION_PENDING', '该来源尚未允许自动读取。');
    const url = checkedUrl(requestedUrl, source.allowHosts).href;
    const canCommit = options.canCommit ?? (() => true);
    const token = randomUUID();
    const cached = transaction(() => {
        const previous = rowFor(source.id, url);
        const blockedUntil = Date.parse(String(previous?.next_check_at ?? ''));
        if (blockedUntil > Date.now()) throw new AppError(503, 'SOURCE_COOLDOWN', '来源处于退避等待中，保留上次有效数据。', { retryAfterSeconds: Math.ceil((blockedUntil - Date.now()) / 1000) });
        const lock = db().prepare('SELECT expires_at FROM source_fetch_locks WHERE source_id=? AND requested_url=?').get(source.id, url);
        if (lock && Date.parse(String(lock.expires_at)) > Date.now()) throw new AppError(503, 'SOURCE_BUSY', '该来源正在检查，稍后重试。', { retryAfterSeconds: 45 });
        db().prepare('INSERT INTO source_fetch_locks VALUES(?,?,?,?) ON CONFLICT(source_id,requested_url) DO UPDATE SET token=excluded.token,expires_at=excluded.expires_at').run(source.id, url, token, new Date(Date.now() + 45000).toISOString());
        return previous;
    });
    function currentLease() {
        const lock = db().prepare('SELECT token,expires_at FROM source_fetch_locks WHERE source_id=? AND requested_url=?').get(source.id, url);
        return canCommit() && lock?.token === token && Date.parse(String(lock.expires_at)) > Date.now();
    }
    try {
        const response: SourceFetchResponse = await (options.fetcher ?? safeFetch)(url, source.allowHosts, {
            etag: nullable(cached?.etag), lastModified: nullable(cached?.last_modified), validatorUrl: nullable(cached?.canonical_url),
        });
        const canonical = checkedUrl(response.url, source.allowHosts).href;
        const unchangedResponse = response.status === 304;
        const validators = conditionalSourceHeaders(canonical, { validatorUrl: nullable(cached?.canonical_url), etag: nullable(cached?.etag), lastModified: nullable(cached?.last_modified) });
        assert(!unchangedResponse || Boolean(cached?.original_text && cached.canonical_url === canonical && Object.keys(validators).length), 502, 'SOURCE_INVALID_304', '来源返回未修改，但没有可用的同一资源原文。');
        const text = unchangedResponse ? String(cached!.original_text) : readableText(response.text);
        assert(text.length > 0, 422, 'SOURCE_EMPTY', '来源没有可保存的文本，保留上次有效数据。');
        const contentHash = hash(text);
        const changed = !cached || cached.content_hash !== contentHash || cached.canonical_url !== canonical;
        const checkedAt = now();
        transaction(() => {
            assert(currentLease(), 409, 'LEASE_LOST', '任务租约失效，未提交来源检查。');
            db().prepare(`INSERT INTO source_fetch_cache(source_id,requested_url,canonical_url,etag,last_modified,original_text,content_hash,last_attempt_at,last_success_at,last_change_at,status,consecutive_failures,next_check_at,last_error_code)
              VALUES(?,?,?,?,?,?,?,?,?,?,?,0,NULL,NULL)
              ON CONFLICT(source_id,requested_url) DO UPDATE SET canonical_url=excluded.canonical_url,etag=excluded.etag,last_modified=excluded.last_modified,original_text=excluded.original_text,content_hash=excluded.content_hash,last_attempt_at=excluded.last_attempt_at,last_success_at=excluded.last_success_at,last_change_at=excluded.last_change_at,status=excluded.status,consecutive_failures=0,next_check_at=NULL,last_error_code=NULL`).run(source.id, url, canonical,
                response.etag ?? (unchangedResponse ? nullable(cached?.etag) : null), response.lastModified ?? (unchangedResponse ? nullable(cached?.last_modified) : null),
                text, contentHash, checkedAt, checkedAt, changed ? checkedAt : String(cached!.last_change_at), changed ? 'changed' : 'unchanged');
        });
        return { text, canonical, contentHash, changed, notModified: unchangedResponse, checkedAt };
    } catch (error) {
        if (currentLease()) transaction(() => {
            const previous = rowFor(source.id, url);
            const failures = Math.min(20, Number(previous?.consecutive_failures ?? 0) + 1);
            const delay = Math.max(retrySeconds(error), Math.min(3600, 60 * 2 ** (failures - 1)));
            const checkedAt = now();
            db().prepare(`INSERT INTO source_fetch_cache(source_id,requested_url,last_attempt_at,status,consecutive_failures,next_check_at,last_error_code)
              VALUES(?,?,?,'failed',?,?,?) ON CONFLICT(source_id,requested_url) DO UPDATE SET last_attempt_at=excluded.last_attempt_at,status='failed',consecutive_failures=excluded.consecutive_failures,next_check_at=excluded.next_check_at,last_error_code=excluded.last_error_code`).run(source.id, url, checkedAt, failures, new Date(Date.now() + delay * 1000).toISOString(), safeCode(error));
        });
        if (error instanceof AppError) {
            const row = rowFor(source.id, url);
            const next = Date.parse(String(row?.next_check_at ?? ''));
            if ([429, 502, 503, 504].includes(error.status) && next > Date.now()) throw new AppError(error.status, safeCode(error), error.message, { retryAfterSeconds: Math.ceil((next - Date.now()) / 1000) });
            throw error;
        }
        const row = rowFor(source.id, url);
        throw new AppError(502, 'SOURCE_DEPENDENCY_FAILURE', '来源暂时无法读取，保留上次有效数据。', { retryAfterSeconds: Math.max(60, Math.ceil((Date.parse(String(row?.next_check_at ?? '')) - Date.now()) / 1000)) });
    } finally {
        db().prepare('DELETE FROM source_fetch_locks WHERE source_id=? AND requested_url=? AND token=?').run(source.id, url, token);
    }
}

/** Saves changed excerpts separately; reviewed packets and published content remain immutable. */
export function recordSourceRevision(sourceId: string, priorItem: Record<string, unknown>, text: string, jobId: string) {
    requireWritable();
    const packet = JSON.parse(String(priorItem.body)) as Record<string, unknown>;
    assert(packet.environment === 'live', 422, 'SOURCE_ENVIRONMENT_MISMATCH', '真实来源修订不能关联演示或未知来源。');
    const original = typeof packet.originalText === 'string' ? packet.originalText : '';
    if (hash(original) === hash(text)) return null;
    return transaction(() => {
        const old = db().prepare('SELECT id FROM source_fetch_revisions WHERE source_id=? AND canonical_url=? AND content_hash=?').get(sourceId, String(priorItem.canonical_url), hash(text));
        if (old) return String(old.id);
        const id = randomUUID(), time = now();
        db().prepare('INSERT INTO source_fetch_revisions VALUES(?,?,?,?,?,?,?,?,?,?)').run(id, sourceId, String(priorItem.id), String(priorItem.canonical_url), hash(original), hash(text), original, text, jobId, time);
        db().prepare("INSERT INTO source_revision_reviews VALUES(?,'pending',1,NULL,NULL,?)").run(id, time);
        audit(null, 'source.revision_detected', 'source', sourceId, null, { revisionId: id, priorSourceItemId: priorItem.id, jobId });
        return id;
    });
}

export interface PublicFreshness {
    lastSuccessfulCheckAt: string | null;
    lastContentChangeAt: string | null;
    sourceCount: number;
    monitoredSourceCount: number;
    checkedSourceCount: number;
    monitoredUrlCount: number;
    checkedUrlCount: number;
    freshUrlCount: number;
    health: 'unverified' | 'healthy' | 'degraded' | 'stale';
    staleAfterHours: 24;
}
/** Public aggregate whitelist. No URLs, original text, headers, job or reviewer identity. */
export function getPublicFreshness(): PublicFreshness {
    initializeCatalog();
    const sources = db().prepare('SELECT body FROM sources').all().map(row => JSON.parse(String(row.body)) as Source).filter(source => source.active);
    const monitored = sources.filter(permitted);
    const monitoredIds = new Set(monitored.map(source => source.id));
    const rows = db().prepare('SELECT source_id,status,last_success_at,last_change_at FROM source_fetch_cache').all().filter(row => monitoredIds.has(String(row.source_id)));
    const checked = rows.filter(row => row.last_success_at);
    const fresh = checked.filter(row => Date.parse(String(row.last_success_at)) >= Date.now() - DAY && row.status !== 'failed');
    const expected = monitored.reduce((total, source) => total + Math.max(1, rows.filter(row => row.source_id === source.id).length), 0);
    const latest = (column: string) => checked.map(row => nullable(row[column])).filter((value): value is string => Boolean(value)).sort().at(-1) ?? null;
    return { lastSuccessfulCheckAt: latest('last_success_at'), lastContentChangeAt: latest('last_change_at'), sourceCount: sources.length,
        monitoredSourceCount: monitored.length, checkedSourceCount: new Set(checked.map(row => row.source_id)).size,
        monitoredUrlCount: expected, checkedUrlCount: checked.length, freshUrlCount: fresh.length,
        health: checked.length === 0 ? 'unverified' : rows.some(row => row.status === 'failed') ? 'degraded' : fresh.length < expected ? 'stale' : 'healthy', staleAfterHours: 24 };
}

export function getSourceHealth(actor: User) {
    editor(actor); initializeCatalog();
    const sources = db().prepare('SELECT id,body FROM sources').all();
    const items = sources.flatMap(row => {
        const source = JSON.parse(String(row.body)) as Source;
        const cached = db().prepare('SELECT requested_url,canonical_url,last_attempt_at,last_success_at,last_change_at,status,consecutive_failures,next_check_at,last_error_code FROM source_fetch_cache WHERE source_id=? ORDER BY last_attempt_at DESC LIMIT 100').all(source.id);
        const count = db().prepare("SELECT COUNT(*) AS n FROM source_fetch_revisions r JOIN source_revision_reviews v ON v.revision_id=r.id WHERE r.source_id=? AND v.status='pending'").get(source.id);
        return (cached.length ? cached : [{ requested_url: source.url, status: 'unknown' }]).map(item => ({
            sourceId: source.id, name: source.name, requestedUrl: String(item.requested_url), canonicalUrl: nullable(item.canonical_url),
            autoAllowed: Boolean(permitted(source)), lastAttemptAt: nullable(item.last_attempt_at), lastSuccessAt: nullable(item.last_success_at), lastChangeAt: nullable(item.last_change_at),
            status: String(item.status) as 'unknown' | 'changed' | 'unchanged' | 'failed', consecutiveFailures: Number(item.consecutive_failures ?? 0), nextCheckAt: nullable(item.next_check_at), lastErrorCode: nullable(item.last_error_code), pendingRevisions: Number(count?.n ?? 0),
        }));
    });
    const pending = db().prepare("SELECT COUNT(*) AS n FROM source_revision_reviews WHERE status='pending'").get();
    return { items, pendingRevisionCount: Number(pending?.n ?? 0) };
}

function revisionFrom(row: Record<string, unknown>) {
    return { id: String(row.id), sourceId: String(row.source_id), priorSourceItemId: String(row.prior_source_item_id), canonicalUrl: String(row.canonical_url),
        previousText: String(row.previous_text), originalText: String(row.original_text), previousHash: String(row.previous_hash), contentHash: String(row.content_hash),
        capturedAt: String(row.captured_at), status: String(row.status) as 'pending' | 'acknowledged' | 'dismissed', version: Number(row.version), reason: nullable(row.reason), updatedAt: String(row.updated_at) };
}
export function getSourceRevisions(actor: User, filters: { sourceId?: string; limit?: number; offset?: number } = {}) {
    editor(actor);
    const { sourceId, limit, offset } = z.object({ sourceId: z.string().min(1).max(200).optional(), limit: z.number().int().min(1).max(100).default(20), offset: z.number().int().min(0).max(100000).default(0) }).parse(filters);
    const where = sourceId ? ' WHERE r.source_id=?' : '';
    const params = sourceId ? [sourceId] : [];
    const rows = db().prepare(`SELECT r.*,v.status,v.version,v.reason,v.updated_at FROM source_fetch_revisions r JOIN source_revision_reviews v ON v.revision_id=r.id${where} ORDER BY r.captured_at DESC,r.id DESC LIMIT ? OFFSET ?`).all(...params, limit, offset);
    const total = Number(db().prepare(`SELECT COUNT(*) AS n FROM source_fetch_revisions r${where}`).get(...params)?.n ?? 0);
    return { items: rows.map(revisionFrom), total, limit, offset };
}
export function reviewSourceRevision(actor: User, id: string, raw: unknown) {
    editor(actor, true);
    const input = z.object({ decision: z.enum(['acknowledge', 'dismiss']), reason: z.string().trim().min(5).max(2000), expectedVersion: z.number().int().positive() }).strict().parse(raw);
    return transaction(() => {
        const row = db().prepare('SELECT * FROM source_revision_reviews WHERE revision_id=?').get(id);
        assert(row, 404, 'NOT_FOUND', '来源修订不存在。');
        assert(Number(row.version) === input.expectedVersion, 409, 'VERSION_CONFLICT', '修订处理状态已变化，请重新核对。');
        if (input.decision === 'dismiss') {
            const active = db().prepare("SELECT c.id FROM source_revision_drafts d JOIN content_items c ON c.id=d.content_id WHERE d.revision_id=? AND json_extract(c.body,'$.sourceRevisionId')=? AND c.status NOT IN('rejected','archived')").get(id, id);
            assert(!active, 409, 'REVISION_HAS_ACTIVE_CONTENT', '该修订已用于内容草稿，请先在内容维护中退回或撤回，避免误以为忽略会取消发布。');
        }
        const status = input.decision === 'acknowledge' ? 'acknowledged' : 'dismissed';
        db().prepare('UPDATE source_revision_reviews SET status=?,version=version+1,actor_id=?,reason=?,updated_at=? WHERE revision_id=? AND version=?').run(status, actor.id, input.reason, now(), id, input.expectedVersion);
        audit(actor.id, 'source.revision_review', 'source_revision', id, { status: row.status, version: row.version }, { status, version: input.expectedVersion + 1, reason: input.reason });
        const result = db().prepare('SELECT r.*,v.status,v.version,v.reason,v.updated_at FROM source_fetch_revisions r JOIN source_revision_reviews v ON v.revision_id=r.id WHERE r.id=?').get(id)!;
        return revisionFrom(result);
    });
}

/** One bounded manual batch using the existing worker; this does not perform network I/O. */
export function enqueueDueSources(actor: User, raw: unknown = {}) {
    editor(actor, true); initializeCatalog();
    const { limit } = z.object({ limit: z.number().int().min(1).max(5).default(5) }).strict().parse(raw);
    return transaction(() => {
        const sources = db().prepare('SELECT body FROM sources ORDER BY id LIMIT 1000').all().map(row => JSON.parse(String(row.body)) as Source).filter(permitted);
        const jobs = [];
        let eligible = 0, skippedActive = 0, skippedRecent = 0;
        for (const source of sources) {
            const rows = db().prepare('SELECT requested_url,last_success_at,next_check_at,status FROM source_fetch_cache WHERE source_id=? ORDER BY COALESCE(last_success_at,\'\') ASC LIMIT 100').all(source.id);
            const candidates = rows.length ? rows : [{ requested_url: source.url }];
            for (const row of candidates) {
                const retryAt = Date.parse(String(row.next_check_at ?? ''));
                const lastSuccess = Date.parse(String(row.last_success_at ?? ''));
                if (retryAt > Date.now() || (Number.isFinite(lastSuccess) && lastSuccess > Date.now() - DAY && row.status !== 'failed')) continue;
                const url = checkedUrl(String(row.requested_url), source.allowHosts).href;
                eligible++;
                const active = db().prepare("SELECT id FROM jobs WHERE kind='ingestion' AND environment='live' AND status IN('queued','running') AND json_extract(payload,'$.sourceId')=? AND json_extract(payload,'$.url')=? LIMIT 1").get(source.id, url);
                if (active) { skippedActive++; continue; }
                if (jobs.length >= limit) continue;
                const bucket = Math.floor(Date.now() / 3600000);
                const key = `source-due:${source.id}:${hash(url)}:${bucket}`;
                if (db().prepare('SELECT id FROM jobs WHERE idempotency_key=?').get(key)) { skippedRecent++; continue; }
                jobs.push(enqueue('ingestion', 'live', { sourceId: source.id, url }, key, actor));
            }
        }
        return { jobs, enqueued: jobs.length, eligible, skippedActive, skippedRecent, limit, intervalHours: 24, note: '仅加入现有队列；等待 worker 检查，变化仍需人工审核。' };
    });
}
