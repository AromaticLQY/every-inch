CREATE TABLE IF NOT EXISTS reviews(
 id TEXT PRIMARY KEY,run_id TEXT NOT NULL REFERENCES eval_runs(id),reviewer_id TEXT NOT NULL REFERENCES users(id),
 decision TEXT NOT NULL CHECK(decision IN('confirmed','rejected')),reason TEXT NOT NULL CHECK(length(reason)>=5),
 previous_status TEXT NOT NULL,created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS reviews_run ON reviews(run_id,created_at);
CREATE TRIGGER IF NOT EXISTS immutable_review BEFORE UPDATE ON reviews BEGIN SELECT RAISE(ABORT,'review_history_immutable'); END;
