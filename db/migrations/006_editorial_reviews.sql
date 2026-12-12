CREATE TABLE IF NOT EXISTS source_item_content(
 source_item_id TEXT PRIMARY KEY REFERENCES source_items(id) ON DELETE RESTRICT,
 content_id TEXT NOT NULL REFERENCES content_items(id) ON DELETE RESTRICT,
 actor_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS source_item_content_target ON source_item_content(content_id);
CREATE TABLE IF NOT EXISTS source_item_reviews(
 id TEXT PRIMARY KEY,
 source_item_id TEXT NOT NULL REFERENCES source_items(id) ON DELETE RESTRICT,
 actor_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 decision TEXT NOT NULL CHECK(decision IN('accept','return','reject','merge')),
 reason TEXT NOT NULL,
 target_item_id TEXT REFERENCES source_items(id) ON DELETE RESTRICT,
 content_id TEXT REFERENCES content_items(id) ON DELETE RESTRICT,
 before_updated_at TEXT NOT NULL,
 after_updated_at TEXT NOT NULL,
 details TEXT NOT NULL,
 created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS source_review_receipts(
 source_item_id TEXT NOT NULL REFERENCES source_items(id) ON DELETE RESTRICT,
 receipt_key TEXT NOT NULL,
 payload_hash TEXT NOT NULL,
 response TEXT NOT NULL,
 PRIMARY KEY(source_item_id,receipt_key)
);
CREATE TRIGGER IF NOT EXISTS immutable_source_item_review BEFORE UPDATE ON source_item_reviews
BEGIN SELECT RAISE(ABORT,'source_review_immutable'); END;
