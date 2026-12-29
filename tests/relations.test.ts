import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CATALOG } from "../content/catalog.ts";
import { closeDatabase, db, transaction } from "../src/server/db.ts";
import { initializeCatalog, createTrial } from "../src/server/repository.ts";
import { createUser } from "../src/server/auth.ts";
import { seedRelations, syncTrialSteps, validateTrialStepIds } from "../src/server/seed-relations.ts";

const temporary = mkdtempSync(join(tmpdir(), "every-inch-relations-"));
const previous = { path: process.env.EVERY_INCH_DB_PATH, readonly: process.env.EVERY_INCH_READONLY_DEMO, vercel: process.env.VERCEL };
const count = (table: string) => Number(db().prepare(`SELECT count(*) n FROM ${table}`).get()?.n);
before(() => {
  closeDatabase(); process.env.EVERY_INCH_DB_PATH = join(temporary, "relations.sqlite"); delete process.env.EVERY_INCH_READONLY_DEMO; delete process.env.VERCEL;
  initializeCatalog(); db().exec(readFileSync(new URL("../db/migrations/003_relations.sql", import.meta.url), "utf8"));
  transaction(() => seedRelations(CATALOG));
});
after(() => {
  closeDatabase(); rmSync(temporary, { recursive: true, force: true });
  for (const [key, value] of [["EVERY_INCH_DB_PATH", previous.path], ["EVERY_INCH_READONLY_DEMO", previous.readonly], ["VERCEL", previous.vercel]] as const) { if (value === undefined) delete process.env[key]; else process.env[key] = value; }
});

test("normalization is idempotent and does not fabricate models, prices or tested capabilities", () => {
  const tables = ["models", "model_versions", "product_model_links", "plans", "capabilities", "capability_claims", "source_claims", "skill_versions", "skill_compatibility", "workflow_steps", "workflow_dependencies"];
  const first = Object.fromEntries(tables.map(table => [table, count(table)]));
  transaction(() => seedRelations(CATALOG));
  assert.deepEqual(Object.fromEntries(tables.map(table => [table, count(table)])), first);
  assert.equal(first.models, 0); assert.equal(first.model_versions, 0);
  assert.equal(first.plans, CATALOG.products.length);
  assert.equal(count("source_item_links"), 0);
  for (const row of db().prepare("SELECT relation,model_version_id FROM product_model_links").all()) { assert.equal(row.relation, "unknown"); assert.equal(row.model_version_id, null); }
  for (const row of db().prepare("SELECT amount,currency,display_name,status,valid_from,valid_to FROM plans").all()) { assert.equal(row.amount, null); assert.equal(row.currency, null); assert.equal(row.display_name, null); assert.equal(row.status, "unresolved"); assert.equal(row.valid_from, null); assert.equal(row.valid_to, null); }
  assert.equal(Number(db().prepare("SELECT count(*) n FROM capability_claims WHERE verification='tested'").get()?.n), 0);
});
test("workflow snapshots normalize ordered steps and only unknown adjacent handoffs", () => {
  assert.equal(count("workflow_steps"), CATALOG.methods.reduce((sum, method) => sum + method.steps.length, 0));
  assert.equal(count("workflow_dependencies"), CATALOG.methods.reduce((sum, method) => sum + Math.max(0, method.steps.length - 1), 0));
  assert.equal(Number(db().prepare("SELECT count(*) n FROM workflow_dependencies WHERE validation_status!='unknown'").get()?.n), 0);
  const method = CATALOG.methods[0], rows = db().prepare("SELECT step_id,position,product_id FROM workflow_steps WHERE method_id=? AND workflow_version=? ORDER BY position").all(method.id, method.version);
  assert.deepEqual(rows.map(row => row.step_id), method.steps.map(step => step.id));
  assert.deepEqual(rows.map(row => Number(row.position)), method.steps.map((_, index) => index + 1));
});
test("relation foreign keys and evidence gates reject unsupported normalized claims", () => {
  const version = db().prepare("SELECT id FROM product_versions LIMIT 1").get()!;
  assert.throws(() => db().prepare("INSERT INTO product_model_links VALUES(?,?,?,?,?,?,?,?)").run("invalid-model", String(version.id), null, "confirmed", CATALOG.sources[0].id, "test", "2026-11-01", "2026-11-01"), /CHECK/);
  const dependency = db().prepare("SELECT * FROM workflow_dependencies LIMIT 1").get()!;
  assert.throws(() => db().prepare("UPDATE workflow_dependencies SET validation_status='validated' WHERE method_id=? AND workflow_version=? AND from_step_id=? AND to_step_id=?").run(String(dependency.method_id), Number(dependency.workflow_version), String(dependency.from_step_id), String(dependency.to_step_id)), /CHECK/);
  const claim = db().prepare("SELECT id FROM capability_claims LIMIT 1").get()!;
  assert.throws(() => db().prepare("INSERT INTO capability_claim_sources VALUES(?,?,?)").run(String(claim.id), "nonexistent-source", "nonexistent-claim"), /capability_claim_source_mismatch|FOREIGN KEY/);
  const pricing = db().prepare("SELECT id,product_id FROM plans LIMIT 1").get()!;
  assert.throws(() => db().prepare("INSERT INTO plans SELECT 'invalid-product-plan',?,product_version_id,plan_key,version+100,display_name,status,pricing_text,amount,currency,free_tier,source_id,checked_at,valid_from,valid_to,created_at,updated_at FROM plans WHERE id=?").run(CATALOG.products.find(product => product.id !== pricing.product_id)!.id, String(pricing.id)), /plan_product_version_mismatch/);
});
test("skill changes create a new immutable version instead of editing history", () => {
  const skill = CATALOG.skills[0], old = count("skill_versions");
  const catalog = structuredClone(CATALOG); catalog.skills[0].recovery += " 测试修订。";
  transaction(() => seedRelations(catalog));
  assert.equal(count("skill_versions"), old + 1);
  transaction(() => seedRelations(catalog)); assert.equal(count("skill_versions"), old + 1);
  const first = db().prepare("SELECT snapshot FROM skill_versions WHERE skill_id=? AND version=1").get(skill.id)!;
  assert.equal(JSON.parse(String(first.snapshot)).recovery, skill.recovery);
  assert.throws(() => db().prepare("UPDATE skill_versions SET snapshot='{}' WHERE skill_id=? AND version=1").run(skill.id), /skill_version_immutable/);
});
test("trial steps distinguish no observation from false and enforce the saved method version", () => {
  const user = createUser("relations-test@every-inch.local", "local-test-password-123", "Relations test");
  const method = CATALOG.methods[0], trial = createTrial(user.id, method.id, "本地测试条件");
  transaction(() => syncTrialSteps(trial));
  const read = () => db().prepare("SELECT step_id,completed,record_status FROM trial_steps WHERE trial_id=? ORDER BY step_id").all(trial.id);
  assert.equal(read().length, method.steps.length); assert.ok(read().every(row => row.completed === null && row.record_status === "not_recorded"));
  transaction(() => syncTrialSteps({ ...trial, steps: { [method.steps[0].id]: false }, updatedAt: new Date().toISOString() }));
  const recorded = read().find(row => row.step_id === method.steps[0].id)!;
  assert.equal(recorded.completed, 0); assert.equal(recorded.record_status, "recorded");
  assert.throws(() => validateTrialStepIds(method.id, method.version, { "invented-step": true }), /保存的方法版本/);
  assert.throws(() => db().prepare("UPDATE trial_steps SET method_id=? WHERE trial_id=?").run(CATALOG.methods[1].id, trial.id), /trial_method_version_mismatch/);
});
