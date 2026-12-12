PRAGMA foreign_keys=ON;

CREATE TABLE IF NOT EXISTS models(
 id TEXT PRIMARY KEY,name TEXT NOT NULL,publisher TEXT,canonical_url TEXT,
 created_at TEXT NOT NULL,updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS model_versions(
 id TEXT PRIMARY KEY,model_id TEXT NOT NULL REFERENCES models(id) ON DELETE RESTRICT,
 version_label TEXT NOT NULL,source_id TEXT REFERENCES sources(id) ON DELETE RESTRICT,
 verification TEXT NOT NULL CHECK(verification IN('unverified','vendor_claim','tested','stale')),
 released_at TEXT,body TEXT NOT NULL,created_at TEXT NOT NULL,updated_at TEXT NOT NULL,
 UNIQUE(model_id,version_label)
);
CREATE TABLE IF NOT EXISTS product_model_links(
 id TEXT PRIMARY KEY,product_version_id TEXT NOT NULL REFERENCES product_versions(id) ON DELETE CASCADE,
 model_version_id TEXT REFERENCES model_versions(id) ON DELETE RESTRICT,
 relation TEXT NOT NULL CHECK(relation IN('confirmed','claimed','unknown')),
 source_id TEXT REFERENCES sources(id) ON DELETE RESTRICT,note TEXT NOT NULL,
 created_at TEXT NOT NULL,updated_at TEXT NOT NULL,
 CHECK((relation='unknown' AND model_version_id IS NULL) OR (relation IN('confirmed','claimed') AND model_version_id IS NOT NULL)),
 CHECK(relation!='confirmed' OR source_id IS NOT NULL)
);
CREATE UNIQUE INDEX IF NOT EXISTS product_model_unknown ON product_model_links(product_version_id) WHERE relation='unknown';
CREATE UNIQUE INDEX IF NOT EXISTS product_model_identified ON product_model_links(product_version_id,model_version_id) WHERE model_version_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS plans(
 id TEXT PRIMARY KEY,product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
 product_version_id TEXT NOT NULL REFERENCES product_versions(id) ON DELETE CASCADE,
 plan_key TEXT NOT NULL,version INTEGER NOT NULL CHECK(version>0),display_name TEXT,
 status TEXT NOT NULL CHECK(status IN('unresolved','identified','retired')),
 pricing_text TEXT NOT NULL,amount REAL CHECK(amount IS NULL OR amount>=0),currency TEXT,
 free_tier TEXT,source_id TEXT REFERENCES sources(id) ON DELETE RESTRICT,
 checked_at TEXT,valid_from TEXT,valid_to TEXT,created_at TEXT NOT NULL,updated_at TEXT NOT NULL,
 UNIQUE(product_version_id,plan_key,version),
 CHECK(amount IS NULL OR currency IS NOT NULL),
 CHECK(valid_to IS NULL OR valid_from IS NULL OR valid_to>=valid_from)
);
CREATE INDEX IF NOT EXISTS plans_product_dates ON plans(product_id,checked_at,valid_from);
CREATE TRIGGER IF NOT EXISTS plan_version_product_insert BEFORE INSERT ON plans
WHEN NOT EXISTS(SELECT 1 FROM product_versions v WHERE v.id=NEW.product_version_id AND v.product_id=NEW.product_id)
BEGIN SELECT RAISE(ABORT,'plan_product_version_mismatch'); END;
CREATE TRIGGER IF NOT EXISTS plan_version_product_update BEFORE UPDATE ON plans
WHEN NOT EXISTS(SELECT 1 FROM product_versions v WHERE v.id=NEW.product_version_id AND v.product_id=NEW.product_id)
BEGIN SELECT RAISE(ABORT,'plan_product_version_mismatch'); END;

CREATE TABLE IF NOT EXISTS capabilities(
 id TEXT PRIMARY KEY,title TEXT NOT NULL,kind TEXT NOT NULL CHECK(kind IN('source_statement','tested_capability')),
 created_at TEXT NOT NULL,updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS source_claims(
 id TEXT PRIMARY KEY,source_id TEXT NOT NULL REFERENCES sources(id) ON DELETE RESTRICT,
 source_item_id TEXT REFERENCES source_items(id) ON DELETE SET NULL,
 claim_text TEXT NOT NULL,source_locator TEXT,kind TEXT NOT NULL CHECK(kind IN('vendor_claim','source_fact','editorial_unverified')),
 verification TEXT NOT NULL CHECK(verification IN('unverified','vendor_claim','tested','stale')),
 created_at TEXT NOT NULL,updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS source_claims_source ON source_claims(source_id,source_item_id);
CREATE TRIGGER IF NOT EXISTS claim_item_source_insert BEFORE INSERT ON source_claims
WHEN NEW.source_item_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM source_items i WHERE i.id=NEW.source_item_id AND i.source_id=NEW.source_id)
BEGIN SELECT RAISE(ABORT,'claim_source_item_mismatch'); END;
CREATE TABLE IF NOT EXISTS capability_claims(
 id TEXT PRIMARY KEY,capability_id TEXT NOT NULL REFERENCES capabilities(id) ON DELETE RESTRICT,
 product_version_id TEXT NOT NULL REFERENCES product_versions(id) ON DELETE CASCADE,
 claim_text TEXT NOT NULL,verification TEXT NOT NULL CHECK(verification IN('unverified','vendor_claim','tested','stale')),
 evidence_asset_id TEXT REFERENCES evidence_assets(id) ON DELETE RESTRICT,note TEXT NOT NULL,
 created_at TEXT NOT NULL,updated_at TEXT NOT NULL,
 CHECK(verification!='tested' OR evidence_asset_id IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS capability_claims_product ON capability_claims(product_version_id,verification);
CREATE TABLE IF NOT EXISTS capability_claim_sources(
 claim_id TEXT NOT NULL REFERENCES capability_claims(id) ON DELETE CASCADE,
 source_id TEXT NOT NULL REFERENCES sources(id) ON DELETE RESTRICT,
 source_claim_id TEXT NOT NULL REFERENCES source_claims(id) ON DELETE RESTRICT,
 PRIMARY KEY(claim_id,source_id)
);
CREATE TRIGGER IF NOT EXISTS capability_source_binding_insert BEFORE INSERT ON capability_claim_sources
WHEN NOT EXISTS(SELECT 1 FROM source_claims c WHERE c.id=NEW.source_claim_id AND c.source_id=NEW.source_id)
BEGIN SELECT RAISE(ABORT,'capability_claim_source_mismatch'); END;

CREATE TABLE IF NOT EXISTS skill_versions(
 skill_id TEXT NOT NULL REFERENCES skills(id) ON DELETE RESTRICT,
 version INTEGER NOT NULL CHECK(version>0),content_hash TEXT NOT NULL,snapshot TEXT NOT NULL,
 verification TEXT NOT NULL CHECK(verification IN('unverified','vendor_claim','tested','stale')),
 created_at TEXT NOT NULL,updated_at TEXT NOT NULL,
 PRIMARY KEY(skill_id,version),UNIQUE(skill_id,content_hash)
);
CREATE TABLE IF NOT EXISTS skill_compatibility(
 skill_id TEXT NOT NULL,skill_version INTEGER NOT NULL,dependency_key TEXT NOT NULL,
 product_id TEXT REFERENCES products(id) ON DELETE RESTRICT,
 input_description TEXT NOT NULL,output_description TEXT NOT NULL,
 input_format TEXT,output_format TEXT,language TEXT,max_bytes INTEGER CHECK(max_bytes IS NULL OR max_bytes>0),
 permissions TEXT NOT NULL,verification TEXT NOT NULL CHECK(verification IN('unknown','declared','verified')),
 evidence_asset_id TEXT REFERENCES evidence_assets(id) ON DELETE RESTRICT,
 created_at TEXT NOT NULL,updated_at TEXT NOT NULL,
 PRIMARY KEY(skill_id,skill_version,dependency_key),
 FOREIGN KEY(skill_id,skill_version) REFERENCES skill_versions(skill_id,version) ON DELETE CASCADE,
 CHECK(verification!='verified' OR evidence_asset_id IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS skill_compatibility_product ON skill_compatibility(product_id,verification);

CREATE TABLE IF NOT EXISTS workflow_steps(
 method_id TEXT NOT NULL,workflow_version INTEGER NOT NULL,step_id TEXT NOT NULL,
 position INTEGER NOT NULL CHECK(position>0),title TEXT NOT NULL,actor TEXT NOT NULL,
 product_id TEXT REFERENCES products(id) ON DELETE RESTRICT,
 input_description TEXT NOT NULL,operation TEXT NOT NULL,output_description TEXT NOT NULL,
 check_text TEXT NOT NULL,recovery TEXT NOT NULL,input_format TEXT,output_format TEXT,
 verification TEXT NOT NULL CHECK(verification IN('unverified','vendor_claim','tested','stale')),
 created_at TEXT NOT NULL,updated_at TEXT NOT NULL,
 PRIMARY KEY(method_id,workflow_version,step_id),UNIQUE(method_id,workflow_version,position),
 FOREIGN KEY(method_id,workflow_version) REFERENCES workflow_versions(method_id,version) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS workflow_step_sources(
 method_id TEXT NOT NULL,workflow_version INTEGER NOT NULL,step_id TEXT NOT NULL,
 source_id TEXT NOT NULL REFERENCES sources(id) ON DELETE RESTRICT,
 PRIMARY KEY(method_id,workflow_version,step_id,source_id),
 FOREIGN KEY(method_id,workflow_version,step_id) REFERENCES workflow_steps(method_id,workflow_version,step_id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS workflow_dependencies(
 method_id TEXT NOT NULL,workflow_version INTEGER NOT NULL,from_step_id TEXT NOT NULL,to_step_id TEXT NOT NULL,
 format_hint TEXT,validation_status TEXT NOT NULL CHECK(validation_status IN('unknown','manual','validated')),
 note TEXT NOT NULL,evidence_asset_id TEXT REFERENCES evidence_assets(id) ON DELETE RESTRICT,
 created_at TEXT NOT NULL,updated_at TEXT NOT NULL,
 PRIMARY KEY(method_id,workflow_version,from_step_id,to_step_id),
 FOREIGN KEY(method_id,workflow_version,from_step_id) REFERENCES workflow_steps(method_id,workflow_version,step_id) ON DELETE CASCADE,
 FOREIGN KEY(method_id,workflow_version,to_step_id) REFERENCES workflow_steps(method_id,workflow_version,step_id) ON DELETE CASCADE,
 CHECK(from_step_id!=to_step_id),CHECK(validation_status!='validated' OR evidence_asset_id IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS workflow_dependencies_state ON workflow_dependencies(validation_status);

CREATE TABLE IF NOT EXISTS source_item_links(
 source_item_id TEXT NOT NULL REFERENCES source_items(id) ON DELETE CASCADE,
 related_item_id TEXT NOT NULL REFERENCES source_items(id) ON DELETE CASCADE,
 relation TEXT NOT NULL CHECK(relation IN('duplicate','reprint','update')),note TEXT NOT NULL,
 created_at TEXT NOT NULL,updated_at TEXT NOT NULL,
 PRIMARY KEY(source_item_id,related_item_id,relation),CHECK(source_item_id!=related_item_id)
);
CREATE TABLE IF NOT EXISTS trial_steps(
 trial_id TEXT NOT NULL REFERENCES personal_trials(id) ON DELETE CASCADE,
 method_id TEXT NOT NULL,method_version INTEGER NOT NULL,step_id TEXT NOT NULL,
 completed INTEGER CHECK(completed IS NULL OR completed IN(0,1)),
 record_status TEXT NOT NULL CHECK(record_status IN('not_recorded','recorded')),
 created_at TEXT NOT NULL,updated_at TEXT NOT NULL,
 PRIMARY KEY(trial_id,step_id),
 FOREIGN KEY(method_id,method_version,step_id) REFERENCES workflow_steps(method_id,workflow_version,step_id) ON DELETE RESTRICT,
 CHECK((record_status='not_recorded' AND completed IS NULL) OR (record_status='recorded' AND completed IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS trial_steps_method ON trial_steps(method_id,method_version,record_status);
CREATE TRIGGER IF NOT EXISTS trial_step_snapshot_insert BEFORE INSERT ON trial_steps
WHEN NOT EXISTS(SELECT 1 FROM personal_trials t WHERE t.id=NEW.trial_id AND t.method_id=NEW.method_id AND t.method_version=NEW.method_version)
BEGIN SELECT RAISE(ABORT,'trial_method_version_mismatch'); END;
CREATE TRIGGER IF NOT EXISTS trial_step_snapshot_update BEFORE UPDATE ON trial_steps
WHEN NOT EXISTS(SELECT 1 FROM personal_trials t WHERE t.id=NEW.trial_id AND t.method_id=NEW.method_id AND t.method_version=NEW.method_version)
BEGIN SELECT RAISE(ABORT,'trial_method_version_mismatch'); END;
CREATE TRIGGER IF NOT EXISTS immutable_skill_version BEFORE UPDATE ON skill_versions BEGIN SELECT RAISE(ABORT,'skill_version_immutable'); END;
