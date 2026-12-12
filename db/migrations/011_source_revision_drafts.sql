CREATE TABLE IF NOT EXISTS source_revision_drafts(
 revision_id TEXT PRIMARY KEY REFERENCES source_fetch_revisions(id) ON DELETE RESTRICT,
 content_id TEXT NOT NULL REFERENCES content_items(id) ON DELETE RESTRICT,
 base_content_version INTEGER,
 created_version INTEGER NOT NULL,
 actor_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 reason TEXT NOT NULL,
 created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS source_revision_draft_content ON source_revision_drafts(content_id);
CREATE TABLE IF NOT EXISTS source_revision_draft_receipts(
 revision_id TEXT NOT NULL REFERENCES source_fetch_revisions(id) ON DELETE RESTRICT,
 receipt_key TEXT NOT NULL,
 payload_hash TEXT NOT NULL,
 response TEXT NOT NULL,
 PRIMARY KEY(revision_id,receipt_key)
);
CREATE TABLE IF NOT EXISTS source_revision_approvals(
 id TEXT PRIMARY KEY,
 revision_id TEXT NOT NULL REFERENCES source_fetch_revisions(id) ON DELETE RESTRICT,
 content_id TEXT NOT NULL REFERENCES content_items(id) ON DELETE RESTRICT,
 content_version INTEGER NOT NULL,
 content_fingerprint TEXT NOT NULL,
 source_review_id TEXT NOT NULL REFERENCES source_item_reviews(id) ON DELETE RESTRICT,
 actor_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS source_revision_approval_lookup ON source_revision_approvals(revision_id,content_id,content_fingerprint);
CREATE TRIGGER IF NOT EXISTS immutable_source_revision_draft BEFORE UPDATE ON source_revision_drafts BEGIN SELECT RAISE(ABORT,'source_revision_draft_immutable'); END;
CREATE TRIGGER IF NOT EXISTS immutable_source_revision_approval BEFORE UPDATE ON source_revision_approvals BEGIN SELECT RAISE(ABORT,'source_revision_approval_immutable'); END;
