PRAGMA foreign_keys=ON;

CREATE TABLE IF NOT EXISTS maintenance_items(
 id TEXT PRIMARY KEY,dedup_key TEXT NOT NULL UNIQUE,
 kind TEXT NOT NULL CHECK(kind IN('stale_test','evidence_unavailable','configuration_change','source_failure')),
 entity_type TEXT NOT NULL,entity_id TEXT NOT NULL,
 environment TEXT NOT NULL CHECK(environment IN('live','fixture')),
 severity TEXT NOT NULL CHECK(severity IN('notice','warning','critical')),
 title TEXT NOT NULL,detail TEXT NOT NULL,facts TEXT NOT NULL,
 status TEXT NOT NULL CHECK(status IN('open','acknowledged','resolved')),
 version INTEGER NOT NULL CHECK(version>0),
 actor_id TEXT REFERENCES users(id) ON DELETE RESTRICT,disposition_reason TEXT,
 first_seen_at TEXT NOT NULL,last_seen_at TEXT NOT NULL,updated_at TEXT NOT NULL,
 CHECK((status='open') OR (actor_id IS NOT NULL AND length(disposition_reason)>=5))
);
CREATE INDEX IF NOT EXISTS maintenance_pending ON maintenance_items(environment,status,kind,last_seen_at);
CREATE INDEX IF NOT EXISTS maintenance_entity ON maintenance_items(entity_type,entity_id);
CREATE TABLE IF NOT EXISTS maintenance_events(
 id TEXT PRIMARY KEY,item_id TEXT NOT NULL REFERENCES maintenance_items(id) ON DELETE RESTRICT,
 from_status TEXT,to_status TEXT NOT NULL,from_version INTEGER,to_version INTEGER NOT NULL,
 actor_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,reason TEXT NOT NULL CHECK(length(reason)>=5),
 created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS maintenance_events_item ON maintenance_events(item_id,created_at);
CREATE TRIGGER IF NOT EXISTS immutable_maintenance_event BEFORE UPDATE ON maintenance_events
BEGIN SELECT RAISE(ABORT,'maintenance_event_immutable'); END;
CREATE TABLE IF NOT EXISTS maintenance_scan_state(
 key TEXT PRIMARY KEY,value TEXT NOT NULL,updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS cost_records(
 id TEXT PRIMARY KEY,run_id TEXT NOT NULL REFERENCES eval_runs(id) ON DELETE RESTRICT,
 environment TEXT NOT NULL CHECK(environment IN('live','fixture')),
 kind TEXT NOT NULL CHECK(kind IN('subscription','per_run','tool','amortized')),
 measurement TEXT NOT NULL CHECK(measurement IN('actual','estimate','unknown')),
 amount REAL CHECK(amount IS NULL OR amount>=0),currency TEXT NOT NULL CHECK(length(currency)=3),
 occurred_at TEXT NOT NULL,basis TEXT NOT NULL CHECK(length(basis)>=5),
 source_asset_id TEXT REFERENCES evidence_assets(id) ON DELETE RESTRICT,source_url TEXT,
 period_start TEXT,period_end TEXT,allocation TEXT,
 status TEXT NOT NULL CHECK(status IN('active','void')),version INTEGER NOT NULL CHECK(version>0),
 actor_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 idempotency_key TEXT NOT NULL,payload_hash TEXT NOT NULL,
 void_reason TEXT,void_actor_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
 created_at TEXT NOT NULL,updated_at TEXT NOT NULL,
 UNIQUE(actor_id,idempotency_key),
 CHECK((measurement='unknown' AND amount IS NULL) OR (measurement IN('actual','estimate') AND amount IS NOT NULL)),
 CHECK(kind!='amortized' OR measurement!='actual'),
 CHECK(period_end IS NULL OR period_start IS NULL OR period_end>=period_start),
 CHECK(status!='void' OR (length(void_reason)>=5 AND void_actor_id IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS costs_run_kind ON cost_records(run_id,status,kind,measurement,currency);
CREATE TRIGGER IF NOT EXISTS cost_environment_insert BEFORE INSERT ON cost_records
WHEN NOT EXISTS(SELECT 1 FROM eval_runs r WHERE r.id=NEW.run_id AND r.environment=NEW.environment)
BEGIN SELECT RAISE(ABORT,'cost_run_environment_mismatch'); END;
CREATE TABLE IF NOT EXISTS labor_records(
 id TEXT PRIMARY KEY,run_id TEXT NOT NULL REFERENCES eval_runs(id) ON DELETE RESTRICT,
 environment TEXT NOT NULL CHECK(environment IN('live','fixture')),
 stage TEXT NOT NULL CHECK(stage IN('setup','operate','revise','review','wait')),
 scope TEXT NOT NULL CHECK(scope IN('one_time','per_run')),
 measurement TEXT NOT NULL CHECK(measurement IN('actual','estimate','unknown')),
 minutes REAL CHECK(minutes IS NULL OR minutes>=0),occurred_at TEXT NOT NULL,
 basis TEXT NOT NULL CHECK(length(basis)>=5),
 actor_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 idempotency_key TEXT NOT NULL,payload_hash TEXT NOT NULL,created_at TEXT NOT NULL,
 UNIQUE(actor_id,idempotency_key),
 CHECK((measurement='unknown' AND minutes IS NULL) OR (measurement IN('actual','estimate') AND minutes IS NOT NULL)),
 CHECK(stage!='setup' OR scope='one_time')
);
CREATE INDEX IF NOT EXISTS labor_run_stage ON labor_records(run_id,stage,scope,measurement);
CREATE TRIGGER IF NOT EXISTS labor_environment_insert BEFORE INSERT ON labor_records
WHEN NOT EXISTS(SELECT 1 FROM eval_runs r WHERE r.id=NEW.run_id AND r.environment=NEW.environment)
BEGIN SELECT RAISE(ABORT,'labor_run_environment_mismatch'); END;
CREATE TRIGGER IF NOT EXISTS immutable_labor_record BEFORE UPDATE ON labor_records
BEGIN SELECT RAISE(ABORT,'labor_record_immutable'); END;
