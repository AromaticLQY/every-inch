import { z } from 'zod';
import type { Source, Update, User } from '../lib/domain.ts';
import { db, transaction } from './db.ts';
import { AppError, assert } from './errors.ts';
import { audit, hash, initializeCatalog, now, requireWritable, saveContent } from './repository.ts';
import { checkedUrl } from './security.ts';
import { checkRevisionContent } from './revision-content.ts';

const identifier = z.string().min(1).max(150);
const text = z.string().trim().min(1).max(1000);
const contentSchema = z.object({
    title: z.string().trim().min(4).max(40).refine(value => /[\u3400-\u9fff]/.test(value)),
    summary: text, taskIds: z.array(identifier).min(1).max(20), productIds: z.array(identifier).max(30),
    changes: text, steps: z.array(text).min(1).max(12), limitations: z.array(text).min(1).max(12),
    publishedAt: z.iso.datetime(), verification: z.enum(['unverified', 'vendor_claim']),
}).strict();
const createSchema = z.object({
    expectedVersion: z.number().int().positive(), expectedSourceUpdatedAt: z.string().min(1),
    expectedSourceConfigUpdatedAt: z.string().min(1), expectedContentVersion: z.number().int().positive().nullable(),
    expectedLatestRevisionId: identifier, allowOlderRevision: z.boolean().default(false),
    reason: z.string().trim().min(5).max(2000), idempotencyKey: z.string().min(8).max(150), content: contentSchema,
}).strict();
export type SourceRevisionDraftInput = z.input<typeof createSchema>;

function authorize(actor: User, write = false) {
    if (write) requireWritable();
    initializeCatalog();
    const user = db().prepare('SELECT role FROM users WHERE id=?').get(actor.id);
    assert(user && ['editor', 'admin'].includes(String(user.role)), 403, 'FORBIDDEN', '需要编辑或管理员权限。');
}
function contextFor(id: string) {
    const row = db().prepare(`SELECT r.*,v.status,v.version,v.reason,v.updated_at,j.environment FROM source_fetch_revisions r
        JOIN source_revision_reviews v ON v.revision_id=r.id JOIN jobs j ON j.id=r.job_id WHERE r.id=?`).get(id);
    assert(row, 404, 'NOT_FOUND', '来源修订不存在。');
    const item = db().prepare('SELECT * FROM source_items WHERE id=?').get(String(row.prior_source_item_id));
    const source = db().prepare('SELECT body,updated_at FROM sources WHERE id=?').get(String(row.source_id));
    assert(item && source, 422, 'SOURCE_PROVENANCE_MISSING', '修订缺少原始来源或候选，不能建立草稿。');
    const linked = db().prepare('SELECT c.id,c.status,c.version,c.body FROM source_item_content x JOIN content_items c ON c.id=x.content_id WHERE x.source_item_id=?').get(String(item.id));
    const latest = db().prepare('SELECT id FROM source_fetch_revisions WHERE prior_source_item_id=? ORDER BY captured_at DESC,rowid DESC LIMIT 1').get(String(item.id));
    const adoption = db().prepare('SELECT content_id,created_version,created_at FROM source_revision_drafts WHERE revision_id=?').get(id);
    const content = linked ? { id: String(linked.id), status: String(linked.status), version: Number(linked.version), body: JSON.parse(String(linked.body)) as Update } : null;
    const sourceBody = JSON.parse(String(source.body)) as Source;
    const time = now();
    const stableId = `update-${hash(String(item.id)).slice(0, 20)}`;
    const initialDraft: Update = {
        id: content?.id ?? stableId, slug: content?.body.slug ?? stableId,
        title: content?.body.title ?? '', summary: content?.body.summary ?? '',
        sourceId: String(row.source_id), sourceUrl: String(row.canonical_url), sourceItemId: String(item.id), sourceRevisionId: id,
        publishedAt: content?.body.publishedAt ?? time, updatedAt: time,
        taskIds: content?.body.taskIds ?? [], productIds: content?.body.productIds ?? [], changes: content?.body.changes ?? '',
        steps: content?.body.steps ?? [], limitations: content?.body.limitations ?? [], verification: 'unverified', status: 'draft',
    };
    return { row, item, source, sourceBody, content, latestRevisionId: String(latest!.id), adoption, initialDraft };
}

/** A private editing context. GET never creates content, calls a model, or changes review state. */
export function getSourceRevisionDraft(actor: User, id: string) {
    authorize(actor);
    const database = db(), ownsSnapshot = !database.isTransaction;
    if (ownsSnapshot) database.exec('BEGIN');
    try {
        const { row, item, source, sourceBody, content, latestRevisionId, adoption, initialDraft } = contextFor(id);
        const result = {
            revision: { id: String(row.id), sourceId: String(row.source_id), priorSourceItemId: String(row.prior_source_item_id),
                canonicalUrl: String(row.canonical_url), previousText: String(row.previous_text), originalText: String(row.original_text),
                previousHash: String(row.previous_hash), contentHash: String(row.content_hash), capturedAt: String(row.captured_at),
                status: String(row.status) as 'pending' | 'acknowledged' | 'dismissed', version: Number(row.version),
                reason: row.reason == null ? null : String(row.reason), updatedAt: String(row.updated_at) },
            sourceItem: { id: String(item.id), status: String(item.status), updatedAt: String(item.updated_at) },
            source: { id: sourceBody.id, name: sourceBody.name, updatedAt: String(source.updated_at), active: sourceBody.active, licenseStatus: sourceBody.licenseStatus },
            content, initialDraft,
            adoption: adoption ? { contentId: String(adoption.content_id), createdVersion: Number(adoption.created_version), createdAt: String(adoption.created_at) } : null,
            latestRevisionId, isLatest: latestRevisionId === id,
        };
        if (ownsSnapshot) database.exec('COMMIT');
        return result;
    } catch (error) {
        if (ownsSnapshot && database.isTransaction) database.exec('ROLLBACK');
        throw error;
    }
}

/** Explicit manual adoption. Original source and last published content remain unchanged. */
export function createSourceRevisionDraft(actor: User, id: string, raw: unknown) {
    authorize(actor, true);
    const parsed = createSchema.safeParse(raw);
    assert(parsed.success, 422, 'INVALID_REVISION_DRAFT', '请填写中文短标题、任务、变化、步骤、限制及当前版本条件。');
    const input = parsed.data;
    return transaction(() => {
        const payloadHash = hash(input);
        const receipt = db().prepare('SELECT payload_hash,response FROM source_revision_draft_receipts WHERE revision_id=? AND receipt_key=?').get(id, input.idempotencyKey);
        if (receipt) {
            assert(receipt.payload_hash === payloadHash, 409, 'IDEMPOTENCY_CONFLICT', '该请求编号已用于另一份修订草稿。');
            return JSON.parse(String(receipt.response)) as SourceRevisionDraftResult;
        }
        const { row, item, source, sourceBody, content, latestRevisionId, adoption, initialDraft } = contextFor(id);
        if (adoption) throw new AppError(409, 'REVISION_ALREADY_ADOPTED', '该修订已建立草稿，请继续编辑现有内容。', { contentId: String(adoption.content_id) });
        assert(row.environment === 'live' && JSON.parse(String(item.body)).environment === 'live', 422, 'FIXTURE_CONTENT_BLOCKED', '演示或未知环境修订不能转为普通内容。');
        assert(!['rejected', 'archived', 'deduplicated', 'failed'].includes(String(item.status)), 409, 'SOURCE_REVIEW_STATE', '请先在来源审核中恢复有效候选，再采用修订。');
        assert(row.status !== 'dismissed', 409, 'REVISION_DISMISSED', '该修订已被忽略，请重新查看并确认处理状态后再建立草稿。');
        assert(Number(row.version) === input.expectedVersion, 409, 'VERSION_CONFLICT', '修订处理状态已变化，请保留输入并重新核对。');
        assert(item.updated_at === input.expectedSourceUpdatedAt, 409, 'SOURCE_VERSION_CONFLICT', '来源候选已变化，请保留输入并重新核对。');
        assert(source.updated_at === input.expectedSourceConfigUpdatedAt, 409, 'SOURCE_CONFIG_CONFLICT', '来源配置或许可已变化，请重新核对。');
        assert((content?.version ?? null) === input.expectedContentVersion, 409, 'CONTENT_VERSION_CONFLICT', '内容已被编辑，请保留输入并重新核对新版本。');
        assert(latestRevisionId === input.expectedLatestRevisionId, 409, 'LATEST_REVISION_CONFLICT', '已发现更新的来源修订，请先查看后再选择。');
        assert(id === latestRevisionId || input.allowOlderRevision, 409, 'OLDER_REVISION_CONFIRMATION', '这不是最新修订，请明确选择采用旧修订。');
        checkedUrl(initialDraft.sourceUrl, sourceBody.allowHosts);
        checkRevisionContent(initialDraft, sourceBody, true);
        const saved = saveContent({ ...initialDraft, ...input.content, status: 'draft', ...(content ? { expectedVersion: content.version } : {}) }, actor, { revisionId: id });
        const time = now();
        db().prepare('INSERT INTO source_revision_drafts VALUES(?,?,?,?,?,?,?)').run(id, saved.id, content?.version ?? null, saved.version, actor.id, input.reason, time);
        db().prepare("UPDATE source_revision_reviews SET status='acknowledged',version=version+1,actor_id=?,reason=?,updated_at=? WHERE revision_id=? AND version=?").run(actor.id, input.reason, time, id, input.expectedVersion);
        audit(actor.id, 'source.revision_drafted', 'source_revision', id,
            { sourceItemId: String(item.id), contentId: content?.id ?? null, contentVersion: content?.version ?? null, revisionVersion: input.expectedVersion },
            { sourceItemId: String(item.id), contentId: saved.id, contentVersion: saved.version, revisionVersion: input.expectedVersion + 1, allowOlderRevision: input.allowOlderRevision, latestRevisionId, reason: input.reason });
        const result: SourceRevisionDraftResult = { revisionId: id, sourceItemId: String(item.id), contentId: saved.id, contentVersion: saved.version, content: saved, reviewState: 'needs_review' };
        db().prepare('INSERT INTO source_revision_draft_receipts VALUES(?,?,?,?)').run(id, input.idempotencyKey, payloadHash, JSON.stringify(result));
        return result;
    });
}
export interface SourceRevisionDraftResult {
    revisionId: string;
    sourceItemId: string;
    contentId: string;
    contentVersion: number;
    content: ReturnType<typeof saveContent>;
    reviewState: 'needs_review';
}
