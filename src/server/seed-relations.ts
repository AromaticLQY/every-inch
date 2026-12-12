import { createHash } from "node:crypto";
import type { Catalog, Claim, Method, Product, Trial } from "../lib/domain.ts";
import { db } from "./db.ts";
import { assert } from "./errors.ts";

const fingerprint = (value: unknown) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
const key = (prefix: string, value: unknown) => `${prefix}-${fingerprint(value).slice(0, 24)}`;
const safeVerification = (value: Claim["verification"]) => value === "tested" ? "unverified" : value;
function formatHint(value: string): string | null {
  if (/\bcsv\b/i.test(value)) return "csv";
  if (/\bjson\b/i.test(value)) return "json";
  if (/\bmarkdown\b|\.md\b/i.test(value)) return "markdown";
  if (/\bpdf\b/i.test(value)) return "pdf";
  return null;
}
function sourceClaim(sourceId: string, claim: Claim, context: string, time: string) {
  const id = key("source-claim", [sourceId, claim.text, context]);
  db().prepare("INSERT OR IGNORE INTO source_claims VALUES(?,?,?,?,?,?,?,?,?)").run(id, sourceId, null, claim.text, null, claim.verification === "vendor_claim" ? "vendor_claim" : "editorial_unverified", safeVerification(claim.verification), time, time);
  return id;
}

/** Called after the core catalog/version rows exist, inside their write transaction. No external calls or invented tests. */
export function seedRelations(catalog: Catalog): void {
  const d = db(), time = new Date().toISOString();
  for (const product of catalog.products) {
    const versions = d.prepare("SELECT id,body FROM product_versions WHERE product_id=? ORDER BY created_at,id").all(product.id);
    for (const row of versions) {
      const snapshot = JSON.parse(String(row.body)) as Product, versionId = String(row.id);
      // Catalog supplies no identified model/version: do not invent a model called "unknown".
      if (!d.prepare("SELECT id FROM product_model_links WHERE product_version_id=? LIMIT 1").get(versionId)) d.prepare("INSERT OR IGNORE INTO product_model_links VALUES(?,?,?,?,?,?,?,?)").run(key("model-link", versionId), versionId, null, "unknown", null, `底层模型身份未登记；目录关系字段为 ${snapshot.modelRelation}，不能据此推断模型版本。`, time, time);
      d.prepare("INSERT OR IGNORE INTO plans VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").run(key("pricing", versionId), snapshot.id, versionId, "unresolved-catalog-pricing", 1, null, "unresolved", snapshot.pricing, null, null, null, snapshot.pricingSourceId || null, snapshot.pricingCheckedAt, null, null, time, time);
      for (const claim of snapshot.claims) {
        const capabilityId = key("capability", claim.text), claimId = key("capability-claim", [versionId, claim]);
        d.prepare("INSERT OR IGNORE INTO capabilities VALUES(?,?,?,?,?)").run(capabilityId, claim.text, "source_statement", time, time);
        d.prepare("INSERT OR IGNORE INTO capability_claims VALUES(?,?,?,?,?,?,?,?,?)").run(claimId, capabilityId, versionId, claim.text, safeVerification(claim.verification), null, claim.verification === "tested" ? "目录无原始评测证据引用，不能继承已实测状态。" : (claim.note || "来源主张，不表示整套任务已实测。"), time, time);
        for (const sourceId of claim.sourceIds) d.prepare("INSERT OR IGNORE INTO capability_claim_sources VALUES(?,?,?)").run(claimId, sourceId, sourceClaim(sourceId, claim, versionId, time));
      }
    }
  }
  for (const skill of catalog.skills) {
    const contentHash = fingerprint(skill);
    const old = d.prepare("SELECT version FROM skill_versions WHERE skill_id=? AND content_hash=?").get(skill.id, contentHash);
    const version = old ? Number(old.version) : Number(d.prepare("SELECT COALESCE(MAX(version),0)+1 version FROM skill_versions WHERE skill_id=?").get(skill.id)?.version);
    if (!old) d.prepare("INSERT INTO skill_versions VALUES(?,?,?,?,?,?,?)").run(skill.id, version, contentHash, JSON.stringify(skill), safeVerification(skill.verification), time, time);
    for (const dependency of skill.dependencies.length ? skill.dependencies : ["未声明外部依赖"]) {
      const product = catalog.products.find(p => p.id === dependency || p.name === dependency);
      d.prepare("INSERT OR IGNORE INTO skill_compatibility VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").run(skill.id, version, dependency, product?.id ?? null, skill.input, skill.output, formatHint(skill.input), formatHint(skill.output), null, null, JSON.stringify(skill.permissions), "unknown", null, time, time);
    }
  }
  for (const method of catalog.methods) {
    const versions = d.prepare("SELECT version,snapshot FROM workflow_versions WHERE method_id=? ORDER BY version").all(method.id);
    for (const row of versions) {
      const snapshot = JSON.parse(String(row.snapshot)) as Method, version = Number(row.version);
      for (const [position, step] of snapshot.steps.entries()) {
        d.prepare("INSERT OR IGNORE INTO workflow_steps VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").run(snapshot.id, version, step.id, position + 1, step.title, step.actor, step.productId, step.input, step.action, step.output, step.check, step.recovery, formatHint(step.input), formatHint(step.output), safeVerification(step.verification), time, time);
        for (const sourceId of step.sourceIds) {
          d.prepare("INSERT OR IGNORE INTO workflow_step_sources VALUES(?,?,?,?)").run(snapshot.id, version, step.id, sourceId);
          sourceClaim(sourceId, { text: step.action, sourceIds: step.sourceIds, verification: step.verification }, `${snapshot.id}:${version}:${step.id}`, time);
        }
        if (position > 0) {
          const before = snapshot.steps[position - 1], output = formatHint(before.output), input = formatHint(step.input);
          d.prepare("INSERT OR IGNORE INTO workflow_dependencies VALUES(?,?,?,?,?,?,?,?,?,?)").run(snapshot.id, version, before.id, step.id, output && output === input ? output : null, "unknown", "按方法步骤顺序生成的交接关系；格式提示不代表已验证兼容或无损传递。", null, time, time);
        }
      }
      for (const claim of snapshot.claims) for (const sourceId of claim.sourceIds) sourceClaim(sourceId, claim, `${snapshot.id}:${version}`, time);
    }
  }
}

export function validateTrialStepIds(methodId: string, version: number, steps: Record<string, boolean>): void {
  const known = new Set(db().prepare("SELECT step_id FROM workflow_steps WHERE method_id=? AND workflow_version=?").all(methodId, version).map(row => String(row.step_id)));
  assert(known.size > 0, 422, "METHOD_STEPS_UNAVAILABLE", "找不到这份方法版本的步骤，请先初始化内容。");
  assert(Object.keys(steps).every(id => known.has(id)), 422, "UNKNOWN_TRIAL_STEP", "试用步骤必须属于保存的方法版本。");
}

/** Invoke in the same transaction as personal_trials create/update; null means no user observation yet. */
export function syncTrialSteps(trial: Trial): void {
  validateTrialStepIds(trial.methodId, trial.methodVersion, trial.steps);
  const d = db(), rows = d.prepare("SELECT step_id FROM workflow_steps WHERE method_id=? AND workflow_version=? ORDER BY position").all(trial.methodId, trial.methodVersion);
  for (const row of rows) {
    const id = String(row.step_id), recorded = Object.hasOwn(trial.steps, id);
    d.prepare("INSERT INTO trial_steps VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(trial_id,step_id) DO UPDATE SET completed=excluded.completed,record_status=excluded.record_status,updated_at=excluded.updated_at").run(trial.id, trial.methodId, trial.methodVersion, id, recorded ? Number(trial.steps[id]) : null, recorded ? "recorded" : "not_recorded", trial.createdAt, trial.updatedAt);
  }
}
