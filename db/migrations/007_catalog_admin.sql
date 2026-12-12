PRAGMA foreign_keys=ON;

CREATE TABLE IF NOT EXISTS catalog_admin_revisions(
 kind TEXT NOT NULL CHECK(kind IN('model','model_version','plan','model_links')),
 entity_id TEXT NOT NULL,revision INTEGER NOT NULL CHECK(revision>0),snapshot TEXT NOT NULL,
 actor_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,created_at TEXT NOT NULL,
 PRIMARY KEY(kind,entity_id,revision)
);
CREATE INDEX IF NOT EXISTS catalog_revisions_date ON catalog_admin_revisions(created_at,kind);
CREATE TRIGGER IF NOT EXISTS catalog_revision_immutable_update BEFORE UPDATE ON catalog_admin_revisions
BEGIN SELECT RAISE(ABORT,'catalog_revision_immutable'); END;
CREATE TRIGGER IF NOT EXISTS catalog_revision_immutable_delete BEFORE DELETE ON catalog_admin_revisions
BEGIN SELECT RAISE(ABORT,'catalog_revision_immutable'); END;

CREATE TABLE IF NOT EXISTS model_version_metadata(
 model_version_id TEXT PRIMARY KEY REFERENCES model_versions(id) ON DELETE RESTRICT,
 source_url TEXT,checked_at TEXT,
 CHECK((source_url IS NULL AND checked_at IS NULL) OR (source_url IS NOT NULL AND checked_at IS NOT NULL))
);
CREATE TABLE IF NOT EXISTS plan_metadata(
 plan_id TEXT PRIMARY KEY REFERENCES plans(id) ON DELETE RESTRICT,source_url TEXT,
 billing_period TEXT NOT NULL CHECK(billing_period IN('unknown','month','year','usage','one_time')),
 billing_unit TEXT,
 CHECK(billing_period!='usage' OR billing_unit IS NOT NULL)
);
CREATE TRIGGER IF NOT EXISTS catalog_plan_immutable_update BEFORE UPDATE ON plans
BEGIN SELECT RAISE(ABORT,'plan_version_immutable'); END;
CREATE TRIGGER IF NOT EXISTS catalog_plan_immutable_delete BEFORE DELETE ON plans
BEGIN SELECT RAISE(ABORT,'plan_version_immutable'); END;
CREATE TRIGGER IF NOT EXISTS catalog_plan_metadata_immutable_update BEFORE UPDATE ON plan_metadata
BEGIN SELECT RAISE(ABORT,'plan_version_immutable'); END;
CREATE TRIGGER IF NOT EXISTS catalog_plan_metadata_immutable_delete BEFORE DELETE ON plan_metadata
BEGIN SELECT RAISE(ABORT,'plan_version_immutable'); END;

CREATE TABLE IF NOT EXISTS catalog_changes(
 id TEXT PRIMARY KEY,kind TEXT NOT NULL CHECK(kind IN('model','model_version','plan','model_links')),
 entity_id TEXT NOT NULL,product_id TEXT REFERENCES products(id) ON DELETE RESTRICT,
 from_version INTEGER NOT NULL CHECK(from_version>=0),to_version INTEGER NOT NULL CHECK(to_version>from_version),
 body TEXT NOT NULL,created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS catalog_changes_product ON catalog_changes(product_id,created_at);
CREATE TRIGGER IF NOT EXISTS catalog_change_immutable_update BEFORE UPDATE ON catalog_changes
BEGIN SELECT RAISE(ABORT,'catalog_change_immutable'); END;
CREATE TRIGGER IF NOT EXISTS catalog_change_immutable_delete BEFORE DELETE ON catalog_changes
BEGIN SELECT RAISE(ABORT,'catalog_change_immutable'); END;
