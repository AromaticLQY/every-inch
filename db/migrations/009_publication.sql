-- Publication consent is separate from immutable protocol and run snapshots.
CREATE TABLE IF NOT EXISTS suite_publication(
 suite_id TEXT NOT NULL,suite_version INTEGER NOT NULL,protocol_hash TEXT NOT NULL,
 materials_public INTEGER NOT NULL DEFAULT 0 CHECK(materials_public IN(0,1)),
 reason TEXT NOT NULL,actor_id TEXT REFERENCES users(id),version INTEGER NOT NULL DEFAULT 1 CHECK(version>0),
 updated_at TEXT NOT NULL,
 PRIMARY KEY(suite_id,suite_version),
 FOREIGN KEY(suite_id,suite_version) REFERENCES eval_suite_versions(suite_id,version)
);
CREATE TABLE IF NOT EXISTS run_output_publication(
 run_id TEXT PRIMARY KEY REFERENCES eval_runs(id),output_redacted INTEGER NOT NULL DEFAULT 0 CHECK(output_redacted IN(0,1)),
 output_hash TEXT NOT NULL,actor_id TEXT NOT NULL REFERENCES users(id),
 version INTEGER NOT NULL DEFAULT 1 CHECK(version>0),updated_at TEXT NOT NULL
);
