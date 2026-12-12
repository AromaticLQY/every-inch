import { createHash } from 'node:crypto';
import type { Source, Update } from '../lib/domain.ts';
import { db } from './db.ts';
import { assert } from './errors.ts';
import { checkedUrl } from './security.ts';

/** A fixed field list excludes state/version clocks but includes every editorial claim. */
export function revisionContentFingerprint(value: Partial<Omit<Update, 'status'>> & { status?: string }) {
    return createHash('sha256').update(JSON.stringify({
        id: value.id, slug: value.slug, title: value.title, summary: value.summary,
        sourceId: value.sourceId, sourceUrl: value.sourceUrl, sourceItemId: value.sourceItemId,
        sourceRevisionId: value.sourceRevisionId, publishedAt: value.publishedAt,
        taskIds: value.taskIds, productIds: value.productIds, changes: value.changes,
        steps: value.steps, limitations: value.limitations, verification: value.verification,
    })).digest('hex');
}

export function checkRevisionContent(item: Partial<Omit<Update, 'status'>> & { status?: string }, source: Source, allowNewBinding = false, requirePermission = true) {
    if (!item.sourceRevisionId) return;
    const revision = db().prepare(`SELECT r.*,j.environment FROM source_fetch_revisions r
        JOIN jobs j ON j.id=r.job_id WHERE r.id=?`).get(item.sourceRevisionId);
    assert(revision && revision.environment === 'live', 422, 'REVISION_NOT_LIVE', '修订不存在，或不属于真实来源。');
    assert(revision.source_id === item.sourceId && revision.prior_source_item_id === item.sourceItemId && revision.canonical_url === item.sourceUrl,
        422, 'REVISION_CONTENT_MISMATCH', '修订与内容的来源、原候选和链接不一致。');
    if (requirePermission) {
        const row = db().prepare('SELECT body FROM sources WHERE id=?').get(source.id);
        const current = row ? JSON.parse(String(row.body)) as Source : undefined;
        assert(current?.active && ['allowed', 'open', 'verified_open', 'permitted'].includes(current.licenseStatus),
            422, 'SOURCE_PERMISSION_PENDING', '该来源已停用或许可待核实，不能采用或发布修订。');
        checkedUrl(String(item.sourceUrl), current.allowHosts);
    }
    const adoption = db().prepare('SELECT content_id FROM source_revision_drafts WHERE revision_id=?').get(item.sourceRevisionId);
    assert(allowNewBinding ? !adoption : adoption?.content_id === item.id,
        409, 'REVISION_BINDING_REQUIRED', '请从来源修订入口建立草稿；已关联的修订不能静默改绑。');
}
