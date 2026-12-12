CREATE TABLE IF NOT EXISTS source_fetch_cache(
  source_id TEXT NOT NULL REFERENCES sources(id),
  requested_url TEXT NOT NULL,
  canonical_url TEXT,
  etag TEXT,
  last_modified TEXT,
  original_text TEXT,
  content_hash TEXT,
  last_attempt_at TEXT NOT NULL,
  last_success_at TEXT,
  last_change_at TEXT,
  status TEXT NOT NULL CHECK(status IN('changed','unchanged','failed')),
  consecutive_failures INTEGER NOT NULL DEFAULT 0,
  next_check_at TEXT,
  last_error_code TEXT,
  PRIMARY KEY(source_id,requested_url)
);
CREATE TABLE IF NOT EXISTS source_fetch_locks(
  source_id TEXT NOT NULL REFERENCES sources(id),
  requested_url TEXT NOT NULL,
  token TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  PRIMARY KEY(source_id,requested_url)
);
CREATE TABLE IF NOT EXISTS source_fetch_revisions(
  id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL REFERENCES sources(id),
  prior_source_item_id TEXT NOT NULL REFERENCES source_items(id),
  canonical_url TEXT NOT NULL,
  previous_hash TEXT NOT NULL,
  content_hash TEXT NOT NULL,
  previous_text TEXT NOT NULL,
  original_text TEXT NOT NULL,
  job_id TEXT NOT NULL REFERENCES jobs(id),
  captured_at TEXT NOT NULL,
  UNIQUE(source_id,canonical_url,content_hash)
);
CREATE TABLE IF NOT EXISTS source_revision_reviews(
  revision_id TEXT PRIMARY KEY REFERENCES source_fetch_revisions(id),
  status TEXT NOT NULL CHECK(status IN('pending','acknowledged','dismissed')),
  version INTEGER NOT NULL DEFAULT 1,
  actor_id TEXT REFERENCES users(id),
  reason TEXT,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS source_fetch_health ON source_fetch_cache(source_id,last_attempt_at);
CREATE INDEX IF NOT EXISTS source_revision_pending ON source_revision_reviews(status,updated_at);
CREATE TRIGGER IF NOT EXISTS immutable_source_fetch_revision BEFORE UPDATE ON source_fetch_revisions BEGIN SELECT RAISE(ABORT,'source_fetch_revision_immutable'); END;
