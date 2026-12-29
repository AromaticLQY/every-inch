import test, { beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { CATALOG } from '../content/catalog.ts';
import type { Source, User } from '../src/lib/domain.ts';
import { createUser } from '../src/server/auth.ts';
import { closeDatabase, db } from '../src/server/db.ts';
import { AppError } from '../src/server/errors.ts';
import { getSourceReview, reviewSourceItem } from '../src/server/editorial.ts';
import { enqueue } from '../src/server/queue.ts';
import { hash, initializeCatalog, readCatalog, saveContent, saveSource } from '../src/server/repository.ts';
import { recordSourceRevision, reviewSourceRevision } from '../src/server/source-freshness.ts';
import { createSourceRevisionDraft, getSourceRevisionDraft } from '../src/server/source-revision-drafts.ts';

let editor: User, user: User, source: Source;
beforeEach(() => {
    closeDatabase(); delete process.env.VERCEL; delete process.env.EVERY_INCH_READONLY_DEMO;
    process.env.EVERY_INCH_DB_PATH = join(mkdtempSync(join(tmpdir(), 'every-inch-revision-draft-')), 'db.sqlite');
    initializeCatalog();
    editor = createUser('editor@revision.local', 'Software-test-only-123!', 'Editor', 'editor');
    user = createUser('user@revision.local', 'Software-test-only-123!', 'User');
    source = { ...CATALOG.sources[0], id: 'revision-source', name: '原创软件测试来源', url: 'https://revision.invalid/article', allowHosts: ['revision.invalid'], licenseStatus: 'allowed', ingest: 'rss', active: true };
    saveSource(source, editor);
});
after(() => closeDatabase());
const original = 'PRIVATE_ORIGINAL 软件测试原创材料：整理会议行动项，未进行产品实测。';
const revised = 'PRIVATE_REVISION 软件测试原创修订：行动项新增负责人字段，仍未做产品实测。';
const reason = 'PRIVATE_REASON 已核对本次修订，仅验证软件工作流。';
const code = (expected: string) => (error: unknown) => error instanceof AppError && error.code === expected;
function candidate(environment: 'live' | 'fixture' = 'live') {
    const id = randomUUID(), time = new Date().toISOString();
    const body = { environment, originalText: original, ai: null, aiChecks: { screened: false, translated: false, titled: false } };
    db().prepare('INSERT INTO source_items VALUES(?,?,?,?,?,?,?,?)').run(id, source.id, source.url, hash(original), 'needs_review', JSON.stringify(body), time, time);
    return db().prepare('SELECT * FROM source_items WHERE id=?').get(id)!;
}
function revision(item: Record<string, unknown>, text = revised, environment: 'live' | 'fixture' = 'live') {
    const job = enqueue('ingestion', environment, { sourceId: source.id, url: source.url }, randomUUID(), editor);
    return recordSourceRevision(source.id, item, text, job.id)!;
}
function fields(title = '会议行动项增加负责人字段') {
    return { title, summary: '原创软件测试说明，检查可审核的来源修订草稿，不属于真实新闻。', taskIds: [CATALOG.tasks[0].id], productIds: [], changes: '新增负责人字段，实际能力尚未验证。', steps: ['核对原文再试用。'], limitations: ['软件流程测试不构成真实产品效果。'], publishedAt: '2026-12-12T01:00:00.000Z', verification: 'unverified' as const };
}
function request(id: string) {
    const context = getSourceRevisionDraft(editor, id);
    return { expectedVersion: context.revision.version, expectedSourceUpdatedAt: context.sourceItem.updatedAt,
        expectedSourceConfigUpdatedAt: context.source.updatedAt, expectedContentVersion: context.content?.version ?? null,
        expectedLatestRevisionId: context.latestRevisionId, reason, idempotencyKey: randomUUID(), content: fields() };
}
function originalPublished(item: Record<string, unknown>) {
    const first = saveContent({ ...fields('旧版本中文标题保持公开'), id: 'published-content', slug: 'published-content', sourceId: source.id, sourceUrl: source.url, sourceItemId: String(item.id), updatedAt: new Date().toISOString(), status: 'draft' }, editor);
    const pending = saveContent({ ...first, expectedVersion: first.version, status: 'needs_review' }, editor);
    reviewSourceItem(editor, String(item.id), { decision: 'accept', reason, expectedUpdatedAt: getSourceReview(editor, String(item.id)).item.updated_at, contentId: first.id, idempotencyKey: randomUUID() });
    return saveContent({ ...pending, expectedVersion: pending.version, status: 'published' }, editor);
}
function acceptRevision(id: string, contentId: string, version: number) {
    const review = getSourceReview(editor, id);
    return reviewSourceItem(editor, id, { decision: 'accept', reason, expectedUpdatedAt: review.item.updated_at, expectedContentVersion: version, contentId, idempotencyKey: randomUUID() });
}

test('same-URL revision becomes the same content draft and only a fresh review can publish it', () => {
    const item = candidate(), originalBody = String(item.body), old = originalPublished(item);
    const id = revision(item), before = getSourceRevisionDraft(editor, id);
    assert.equal(before.initialDraft.id, old.id); assert.equal(before.content?.status, 'published');
    assert.equal(before.initialDraft.title, old.title); assert.equal(before.initialDraft.sourceRevisionId, id);
    const result = createSourceRevisionDraft(editor, id, request(id));
    assert.equal(result.contentId, old.id); assert.equal(result.contentVersion, old.version + 1);
    assert.equal(readCatalog().updates.find(value => value.id === old.id)?.title, old.title);
    assert.equal(String(db().prepare('SELECT body FROM source_items WHERE id=?').get(String(item.id))!.body), originalBody);
    const pending = saveContent({ ...result.content, expectedVersion: result.contentVersion, status: 'needs_review' }, editor);
    assert.throws(() => saveContent({ ...pending, expectedVersion: pending.version, status: 'published' }, editor), code('REVISION_REVIEW_REQUIRED'));
    const accepted = acceptRevision(String(item.id), result.contentId, pending.version);
    assert.equal(accepted.revision?.originalText, revised); assert.equal(accepted.revision?.reviewed, true);
    const published = saveContent({ ...pending, expectedVersion: pending.version, status: 'published' }, editor);
    assert.equal(readCatalog().updates.find(value => value.id === old.id)?.title, fields().title);
    assert.equal(published.sourceRevisionId, id);
    const output = JSON.stringify(readCatalog().updates);
    for (const privateValue of ['PRIVATE_ORIGINAL', 'PRIVATE_REVISION', 'PRIVATE_REASON', 'content_fingerprint']) assert.ok(!output.includes(privateValue));
    assert.throws(() => db().prepare("UPDATE source_revision_approvals SET content_fingerprint='x'").run(), /immutable/);
});

test('creating a first draft requires human fields and never fills them from raw text or old AI', () => {
    const item = candidate(), id = revision(item), before = getSourceRevisionDraft(editor, id);
    assert.equal(before.initialDraft.title, ''); assert.deepEqual(before.initialDraft.taskIds, []);
    assert.equal(db().prepare('SELECT COUNT(*) AS n FROM source_revision_drafts').get()!.n, 0);
    assert.throws(() => createSourceRevisionDraft(editor, id, { ...request(id), content: { ...fields(), title: 'English title' } }), code('INVALID_REVISION_DRAFT'));
    assert.equal(db().prepare('SELECT COUNT(*) AS n FROM source_revision_drafts').get()!.n, 0);
    const saved = createSourceRevisionDraft(editor, id, request(id));
    assert.equal(saved.contentVersion, 1); assert.equal(saved.content.verification, 'unverified');
    assert.equal(getSourceRevisionDraft(editor, id).adoption?.contentId, saved.contentId);
});

test('stable request replay creates one version, and another payload or adoption is rejected', () => {
    const item = candidate(), id = revision(item), input = request(id);
    const first = createSourceRevisionDraft(editor, id, input);
    assert.deepEqual(createSourceRevisionDraft(editor, id, input), first);
    assert.equal(Number(db().prepare('SELECT COUNT(*) AS n FROM content_versions WHERE content_id=?').get(first.contentId)!.n), 1);
    assert.throws(() => createSourceRevisionDraft(editor, id, { ...input, reason: '另一项操作不能复用相同编号。' }), code('IDEMPOTENCY_CONFLICT'));
    assert.throws(() => createSourceRevisionDraft(editor, id, request(id)), code('REVISION_ALREADY_ADOPTED'));
    assert.throws(() => db().prepare("UPDATE source_revision_drafts SET reason='changed'").run(), /immutable/);
});

test('manual content edits and source/config/revision changes conflict without overwriting any version', () => {
    const item = candidate(), published = originalPublished(item), id = revision(item), staleContent = request(id);
    saveContent({ ...published, title: '另一位编辑保存的中文标题', expectedVersion: published.version, status: 'draft' }, editor);
    assert.throws(() => createSourceRevisionDraft(editor, id, staleContent), code('CONTENT_VERSION_CONFLICT'));
    const staleSource = request(id);
    db().prepare('UPDATE source_items SET updated_at=? WHERE id=?').run('2026-12-12T02:00:00.000Z', String(item.id));
    assert.throws(() => createSourceRevisionDraft(editor, id, staleSource), code('SOURCE_VERSION_CONFLICT'));
    const staleConfig = request(id);
    saveSource({ ...source, name: '更新后的登记名称' }, editor, staleConfig.expectedSourceConfigUpdatedAt);
    assert.throws(() => createSourceRevisionDraft(editor, id, staleConfig), code('SOURCE_CONFIG_CONFLICT'));
    const staleRevision = request(id);
    reviewSourceRevision(editor, id, { decision: 'acknowledge', reason, expectedVersion: staleRevision.expectedVersion });
    assert.throws(() => createSourceRevisionDraft(editor, id, staleRevision), code('VERSION_CONFLICT'));
    assert.equal(db().prepare('SELECT COUNT(*) AS n FROM source_revision_drafts').get()!.n, 0);
    assert.equal(getSourceRevisionDraft(editor, id).content?.body.title, '另一位编辑保存的中文标题');
});

test('a newer detected revision invalidates the context and selecting an older excerpt is explicit', () => {
    const item = candidate(), older = revision(item), stale = request(older);
    const newer = revision(item, revised + ' 更新检查清单。');
    assert.throws(() => createSourceRevisionDraft(editor, older, stale), code('LATEST_REVISION_CONFLICT'));
    assert.equal(getSourceRevisionDraft(editor, older).latestRevisionId, newer);
    const input = request(older);
    assert.throws(() => createSourceRevisionDraft(editor, older, input), code('OLDER_REVISION_CONFIRMATION'));
    const saved = createSourceRevisionDraft(editor, older, { ...input, allowOlderRevision: true });
    const next = createSourceRevisionDraft(editor, newer, request(newer));
    assert.equal(next.contentId, saved.contentId); assert.equal(next.content.sourceRevisionId, newer);
    assert.equal(next.contentVersion, saved.contentVersion + 1);
});

test('omitting a revision binding preserves it and swapping to an old or unknown revision is blocked', () => {
    const item = candidate(), id = revision(item), saved = createSourceRevisionDraft(editor, id, request(id));
    const { sourceRevisionId: _revisionId, ...omitted } = saved.content; void _revisionId;
    const pending = saveContent({ ...omitted, expectedVersion: saved.contentVersion, status: 'needs_review' }, editor);
    assert.equal(pending.sourceRevisionId, id);
    assert.throws(() => saveContent({ ...pending, sourceRevisionId: '', expectedVersion: pending.version, status: 'draft' }, editor), code('REVISION_BINDING_LOCKED'));
    assert.throws(() => saveContent({ ...pending, sourceRevisionId: 'invented-id', expectedVersion: pending.version, status: 'draft' }, editor), code('REVISION_BINDING_LOCKED'));
    assert.throws(() => saveContent({ ...pending, sourceRevisionId: id, id: 'other-content', status: 'draft' }, editor), code('REVISION_BINDING_LOCKED'));
    const newer = revision(item, revised + ' 第二次更新。'), adopted = createSourceRevisionDraft(editor, newer, request(newer));
    assert.throws(() => saveContent({ ...adopted.content, sourceRevisionId: id, expectedVersion: adopted.contentVersion, status: 'draft' }, editor), code('REVISION_BINDING_LOCKED'));
});

test('changing reviewed copy invalidates publication and accepting a stale content version is rejected', () => {
    const item = candidate(), id = revision(item), saved = createSourceRevisionDraft(editor, id, request(id));
    const pending = saveContent({ ...saved.content, expectedVersion: saved.contentVersion, status: 'needs_review' }, editor);
    acceptRevision(String(item.id), saved.contentId, pending.version);
    const edited = saveContent({ ...pending, title: '采纳以后再次修改的中文标题', expectedVersion: pending.version, status: 'draft' }, editor);
    const requeued = saveContent({ ...edited, expectedVersion: edited.version, status: 'needs_review' }, editor);
    assert.equal(getSourceReview(editor, String(item.id)).revision?.reviewed, false);
    assert.throws(() => saveContent({ ...requeued, expectedVersion: requeued.version, status: 'published' }, editor), code('REVISION_REVIEW_REQUIRED'));
    assert.throws(() => acceptRevision(String(item.id), saved.contentId, pending.version), code('CONTENT_VERSION_CONFLICT'));
    acceptRevision(String(item.id), saved.contentId, requeued.version);
    assert.equal(saveContent({ ...requeued, expectedVersion: requeued.version, status: 'published' }, editor).title, edited.title);
});

test('revoked source permission blocks adoption and publishing while withdrawal remains possible', () => {
    const item = candidate(), id = revision(item), saved = createSourceRevisionDraft(editor, id, request(id));
    const pending = saveContent({ ...saved.content, expectedVersion: saved.contentVersion, status: 'needs_review' }, editor);
    acceptRevision(String(item.id), saved.contentId, pending.version);
    const published = saveContent({ ...pending, expectedVersion: pending.version, status: 'published' }, editor);
    const token = getSourceRevisionDraft(editor, id).source.updatedAt;
    saveSource({ ...source, active: false, licenseStatus: 'pending', allowHosts: ['different.invalid'] }, editor, token);
    assert.throws(() => saveContent({ ...published, expectedVersion: published.version, status: 'draft' }, editor), code('HOST_NOT_ALLOWED'));
    const withdrawn = saveContent({ ...published, expectedVersion: published.version, status: 'archived' }, editor);
    assert.equal(withdrawn.status, 'archived');
    assert.equal(readCatalog().updates.some(value => value.id === saved.contentId), false);
    const newer = revision(item, revised + ' 不应采用的后续修订。');
    assert.throws(() => createSourceRevisionDraft(editor, newer, request(newer)), code('HOST_NOT_ALLOWED'));
});

test('fixture jobs, forged roles and read-only mode cannot adopt or read private revisions', () => {
    const item = candidate(), fixtureId = revision(item, revised, 'fixture');
    assert.throws(() => createSourceRevisionDraft(editor, fixtureId, request(fixtureId)), code('FIXTURE_CONTENT_BLOCKED'));
    assert.throws(() => getSourceRevisionDraft({ ...user, role: 'admin' }, fixtureId), code('FORBIDDEN'));
    assert.throws(() => createSourceRevisionDraft({ ...user, role: 'admin' }, fixtureId, request(fixtureId)), code('FORBIDDEN'));
    process.env.EVERY_INCH_READONLY_DEMO = '1';
    assert.throws(() => createSourceRevisionDraft(editor, fixtureId, {}), code('READ_ONLY_PREVIEW'));
    delete process.env.EVERY_INCH_READONLY_DEMO;
});

test('discarded revisions must be reopened and active adopted content cannot be silently dismissed', () => {
    const item = candidate(), id = revision(item), initial = request(id);
    reviewSourceRevision(editor, id, { decision: 'dismiss', reason, expectedVersion: initial.expectedVersion });
    assert.throws(() => createSourceRevisionDraft(editor, id, request(id)), code('REVISION_DISMISSED'));
    reviewSourceRevision(editor, id, { decision: 'acknowledge', reason, expectedVersion: getSourceRevisionDraft(editor, id).revision.version });
    createSourceRevisionDraft(editor, id, request(id));
    assert.throws(() => reviewSourceRevision(editor, id, { decision: 'dismiss', reason, expectedVersion: getSourceRevisionDraft(editor, id).revision.version }), code('REVISION_HAS_ACTIVE_CONTENT'));
});

test('invalid task associations roll back the draft, adoption, receipt and review state together', () => {
    const item = candidate(), id = revision(item), input = request(id);
    assert.throws(() => createSourceRevisionDraft(editor, id, { ...input, content: { ...input.content, taskIds: ['missing-task'] } }), code('TASK_REQUIRED'));
    const context = getSourceRevisionDraft(editor, id);
    assert.equal(context.content, null); assert.equal(context.adoption, null); assert.equal(context.revision.version, 1);
    assert.equal(db().prepare('SELECT COUNT(*) AS n FROM source_revision_draft_receipts').get()!.n, 0);
});
