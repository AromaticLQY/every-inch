import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { CATALOG } from '../content/catalog.ts';
import type { User } from '../src/lib/domain.ts';
import { closeDatabase, db, transaction } from '../src/server/db.ts';
import { createUser } from '../src/server/auth.ts';
import { getSuite, initializeCatalog } from '../src/server/repository.ts';
import { saveEntity } from '../src/server/entities.ts';
import { seedRelations } from '../src/server/seed-relations.ts';
import { getCatalogHistory, listCatalogAdmin, publicProductFacts, replaceProductModels, saveModel, saveModelVersion, savePlan } from '../src/server/catalog-admin.ts';

const temporary = mkdtempSync(join(tmpdir(), 'every-inch-catalog-admin-'));
const previous = { path: process.env.EVERY_INCH_DB_PATH, readonly: process.env.EVERY_INCH_READONLY_DEMO, vercel: process.env.VERCEL };
const reason = '本地隔离数据库中的领域合同测试';
const source = CATALOG.sources.find(item => item.active && item.allowHosts.includes(new URL(item.url).hostname))!;
const provenance = { sourceId: source.id, sourceUrl: source.url, checkedAt: '2026-11-01T00:00:00Z' };
let admin: User, ordinary: User;
before(() => {
  closeDatabase(); process.env.EVERY_INCH_DB_PATH = join(temporary, 'catalog.sqlite'); delete process.env.EVERY_INCH_READONLY_DEMO; delete process.env.VERCEL;
  initializeCatalog(); admin = createUser('catalog-editor@every-inch.local', 'isolated-test-password-123', 'Catalog editor', 'editor'); ordinary = createUser('catalog-user@every-inch.local', 'isolated-test-password-456', 'Catalog user');
});
after(() => {
  closeDatabase(); rmSync(temporary, { recursive: true, force: true });
  for (const [key, value] of [['EVERY_INCH_DB_PATH', previous.path], ['EVERY_INCH_READONLY_DEMO', previous.readonly], ['VERCEL', previous.vercel]] as const) { if (value === undefined) delete process.env[key]; else process.env[key] = value; }
});
function modelWithVersion(suffix: string) {
  const model = saveModel(admin, { id: `test-model-${suffix}`, name: `Isolated test model ${suffix}`, expectedVersion: 0, reason });
  const version = saveModelVersion(admin, { id: `test-model-${suffix}-v1`, modelId: model.id, versionLabel: 'isolated-test-v1', expectedVersion: 0, reason });
  return { model, version };
}
function planInput(key: string) {
  const product = listCatalogAdmin(admin).products[0];
  return { productId: product.id, productVersionId: product.versions[0].id, planKey: key, status: 'identified' as const, displayName: 'Isolated test plan', pricingText: '合成合同测试数据，不是实际价格', amount: 20, currency: 'USD', billingPeriod: 'month' as const, ...provenance, expectedVersion: 0, reason };
}

test('catalog roles use database identity and reject forged editor fields and read-only writes', () => {
  assert.throws(() => listCatalogAdmin({ ...ordinary, role: 'admin' }), error => (error as { code: string }).code === 'FORBIDDEN');
  assert.throws(() => saveModel({ ...ordinary, role: 'editor' }, { id: 'forged-model', name: 'forged', expectedVersion: 0, reason }), error => (error as { code: string }).code === 'FORBIDDEN');
  process.env.EVERY_INCH_READONLY_DEMO = '1';
  try { assert.throws(() => saveModel(admin, { id: 'preview-model', name: 'preview', expectedVersion: 0, reason }), error => (error as { code: string }).code === 'READ_ONLY_PREVIEW'); }
  finally { delete process.env.EVERY_INCH_READONLY_DEMO; }
});

test('model edits enforce expected revisions and preserve immutable history and provenance', () => {
  const first = saveModel(admin, { id: 'test-history-model', name: 'Isolated original', expectedVersion: 0, reason });
  assert.equal(first.revision, 1); assert.equal(first.sourceId, null); assert.equal(first.checkedAt, null); assert.equal(first.verification, 'unverified');
  const changed = saveModel(admin, { id: first.id, name: 'Isolated correction', expectedVersion: 1, ...provenance, verification: 'vendor_claim', reason });
  assert.equal(changed.revision, 2);
  assert.throws(() => saveModel(admin, { id: first.id, name: 'Stale edit', expectedVersion: 1, reason }), error => (error as { code: string }).code === 'VERSION_CONFLICT');
  const history = getCatalogHistory(admin, 'model', first.id);
  assert.equal(history.length, 2); assert.equal((history[1].snapshot as { name: string }).name, 'Isolated original');
  assert.throws(() => db().prepare("UPDATE catalog_admin_revisions SET snapshot='{}' WHERE kind='model' AND entity_id=?").run(first.id), /catalog_revision_immutable/);
  assert.throws(() => db().prepare("DELETE FROM catalog_admin_revisions WHERE kind='model' AND entity_id=?").run(first.id), /catalog_revision_immutable/);
});

test('model facts reject fake tested status, unbound domains and invalid calendar dates', () => {
  assert.throws(() => saveModel(admin, { id: 'tested-model', name: 'fake', verification: 'tested', expectedVersion: 0, reason }), error => (error as { code: string }).code === 'INVALID_CATALOG_RECORD');
  assert.throws(() => saveModel(admin, { id: 'unbound-model', name: 'unbound', ...provenance, sourceUrl: 'https://unrelated.example.com/news', expectedVersion: 0, reason }), error => (error as { code: string }).code === 'HOST_NOT_ALLOWED');
  assert.throws(() => saveModel(admin, { id: 'bad-date-model', name: 'invalid', ...provenance, checkedAt: '2026-02-30', expectedVersion: 0, reason }), error => (error as { code: string }).code === 'INVALID_CATALOG_RECORD');
  assert.throws(() => saveModel(admin, { id: 'unproven-model', name: 'unproven', verification: 'vendor_claim', expectedVersion: 0, reason }), error => (error as { code: string }).code === 'MODEL_SOURCE_REQUIRED');
});

test('model version correction retains identity and previous fact snapshots', () => {
  const { model, version } = modelWithVersion('revision');
  const changed = saveModelVersion(admin, { id: version.id, modelId: model.id, versionLabel: version.versionLabel, ...provenance, verification: 'vendor_claim', notes: '合成资料修正，仍未本站实测', expectedVersion: 1, reason });
  assert.equal(changed.revision, 2); assert.equal(changed.releasedAt, null);
  const history = getCatalogHistory(admin, 'model_version', version.id);
  assert.equal(history.length, 2); assert.equal((history[1].snapshot as { sourceId: string | null }).sourceId, null);
  assert.throws(() => saveModelVersion(admin, { id: version.id, modelId: model.id, versionLabel: 'different-label', expectedVersion: 2, reason }), error => (error as { code: string }).code === 'MODEL_VERSION_IDENTITY_FIXED');
  assert.throws(() => saveModelVersion(admin, { id: 'duplicate-semantic-version', modelId: model.id, versionLabel: version.versionLabel, expectedVersion: 0, reason }), error => (error as { code: string }).code === 'MODEL_VERSION_EXISTS');
});

test('plan changes append immutable versions and never infer subscription amortization', () => {
  const input = planInput('test-plan-history'), first = savePlan(admin, input);
  const changed = savePlan(admin, { ...input, amount: 25, expectedVersion: 1 });
  assert.notEqual(first.id, changed.id); assert.equal(changed.version, 2);
  assert.equal(Number(db().prepare('SELECT amount FROM plans WHERE id=?').get(first.id)?.amount), 20);
  assert.equal(changed.billingPeriod, 'month'); assert.equal(changed.billingUnit, null);
  assert.throws(() => savePlan(admin, { ...input, expectedVersion: 1 }), error => (error as { code: string }).code === 'VERSION_CONFLICT');
  assert.throws(() => db().prepare('UPDATE plans SET amount=999 WHERE id=?').run(first.id), /plan_version_immutable/);
  const history = getCatalogHistory(admin, 'plan', `${input.productId}:${input.planKey}`);
  assert.deepEqual(history.map(row => (row.snapshot as { amount: number }).amount), [25, 20]);
  const event = db().prepare("SELECT body FROM catalog_changes WHERE kind='plan' AND entity_id=? ORDER BY to_version DESC LIMIT 1").get(`${input.productId}:${input.planKey}`)!;
  assert.deepEqual(JSON.parse(String(event.body)).affectedProductIds, [input.productId]);
});

test('plan validation rejects invented price units, missing sources and cross-product snapshots', () => {
  const input = planInput('test-invalid-plan');
  assert.throws(() => savePlan(admin, { ...input, currency: null }), error => (error as { code: string }).code === 'PRICE_BASIS_REQUIRED');
  assert.throws(() => savePlan(admin, { ...input, billingPeriod: 'unknown' }), error => (error as { code: string }).code === 'PRICE_BASIS_REQUIRED');
  assert.throws(() => savePlan(admin, { ...input, billingPeriod: 'usage' }), error => (error as { code: string }).code === 'BILLING_UNIT_REQUIRED');
  assert.throws(() => savePlan(admin, { ...input, sourceId: null, sourceUrl: null, checkedAt: null }), error => (error as { code: string }).code === 'PLAN_SOURCE_REQUIRED');
  assert.throws(() => savePlan(admin, { ...input, validFrom: '2026-11-01', validTo: '2026-10-31' }), error => (error as { code: string }).code === 'INVALID_PRICE_DATES');
  const other = listCatalogAdmin(admin).products.find(product => product.id !== input.productId)!;
  assert.throws(() => savePlan(admin, { ...input, productVersionId: other.versions[0].id }), error => (error as { code: string }).code === 'PRODUCT_VERSION_MISMATCH');
  const unresolved = savePlan(admin, { ...input, planKey: 'test-unresolved', displayName: null, status: 'unresolved', pricingText: '未知套餐与价格，待人工核验', amount: null, currency: null, billingPeriod: 'unknown', sourceId: null, sourceUrl: null, checkedAt: null });
  assert.equal(unresolved.amount, null); assert.equal(unresolved.displayName, null); assert.equal(unresolved.checkedAt, null);
  const sameDay = savePlan(admin, { ...input, planKey: 'test-same-day', validFrom: '2026-11-01', validTo: '2026-11-01T00:00:00Z' });
  assert.equal(sameDay.validFrom, sameDay.validTo);
});

test('product model maps replace the current projection, preserve history and survive reseeding', () => {
  const { model, version } = modelWithVersion('mapping'), product = listCatalogAdmin(admin).products[0];
  const input = { productVersionId: product.versions[0].id, links: [{ modelVersionId: version.id, relation: 'claimed', sourceId: source.id, sourceUrl: source.url, note: '仅为隔离测试关系，非本站实测' }], expectedVersion: 0, reason };
  const mapped = replaceProductModels(admin, input); assert.equal(mapped.version, 1);
  assert.equal(Number(db().prepare("SELECT count(*) n FROM product_model_links WHERE product_version_id=? AND relation='unknown'").get(input.productVersionId)?.n), 0);
  transaction(() => seedRelations(CATALOG));
  assert.equal(Number(db().prepare("SELECT count(*) n FROM product_model_links WHERE product_version_id=? AND relation='unknown'").get(input.productVersionId)?.n), 0);
  saveModel(admin, { id: model.id, name: model.name, expectedVersion: 1, reason });
  const event = db().prepare("SELECT body FROM catalog_changes WHERE kind='model' AND entity_id=? ORDER BY to_version DESC LIMIT 1").get(model.id)!;
  assert.deepEqual(JSON.parse(String(event.body)).affectedProductIds, [product.id]);
  const cleared = replaceProductModels(admin, { ...input, expectedVersion: 1, links: [{ modelVersionId: null, relation: 'unknown', sourceId: null, sourceUrl: null, note: '核验依据不足，恢复为未知关系' }] });
  assert.equal(cleared.version, 2);
  const history = getCatalogHistory(admin, 'model_links', input.productVersionId);
  assert.equal((history[1].snapshot as { links: { modelVersionId: string }[] }).links[0].modelVersionId, version.id);
  assert.throws(() => replaceProductModels(admin, input), error => (error as { code: string }).code === 'VERSION_CONFLICT');
});

test('model maps require known versions and exact registered provenance', () => {
  const product = listCatalogAdmin(admin).products[1], { version } = modelWithVersion('invalid-map');
  const input = { productVersionId: product.versions[0].id, links: [{ modelVersionId: version.id, relation: 'confirmed', sourceId: source.id, sourceUrl: source.url, note: '隔离的映射约束测试记录' }], expectedVersion: 0, reason };
  assert.throws(() => replaceProductModels(admin, { ...input, links: [{ ...input.links[0], modelVersionId: 'nonexistent-model-version' }] }), error => (error as { code: string }).code === 'UNKNOWN_MODEL_VERSION');
  assert.throws(() => replaceProductModels(admin, { ...input, links: [{ ...input.links[0], sourceId: null, sourceUrl: null }] }), error => (error as { code: string }).code === 'MODEL_LINK_SOURCE_REQUIRED');
  assert.throws(() => replaceProductModels(admin, { ...input, links: [{ ...input.links[0], sourceUrl: 'https://unrelated.example.com/reference' }] }), error => (error as { code: string }).code === 'HOST_NOT_ALLOWED');
  assert.throws(() => replaceProductModels(admin, { ...input, links: [...input.links, { modelVersionId: null, relation: 'unknown', sourceId: null, sourceUrl: null, note: '仍然未知，不能与已知同时存在' }] }), error => (error as { code: string }).code === 'UNKNOWN_LINK_EXCLUSIVE');
  assert.throws(() => replaceProductModels(admin, { ...input, links: [input.links[0], input.links[0]] }), error => (error as { code: string }).code === 'DUPLICATE_MODEL_LINK');
});

test('public facts expose current same-version plans and models without private notes or mutating frozen candidates', () => {
  const suite = CATALOG.suites[0], frozenBefore = JSON.stringify(getSuite(suite.id, suite.version));
  const input = planInput('test-public-facts'), canary = 'PRIVATE_EDITORIAL_CANARY_30921';
  const old = savePlan(admin, input), current = savePlan(admin, { ...input, amount: 27, expectedVersion: 1, reason: canary });
  const { model, version } = modelWithVersion('public');
  saveModelVersion(admin, { id: version.id, modelId: model.id, versionLabel: version.versionLabel, notes: canary, ...provenance, expectedVersion: 1, reason: canary });
  const currentLinks = listCatalogAdmin(admin).links.find(link => link.productVersionId === input.productVersionId)!;
  replaceProductModels(admin, { productVersionId: input.productVersionId, links: [{ modelVersionId: version.id, relation: 'claimed', sourceId: source.id, sourceUrl: source.url, note: canary }], expectedVersion: currentLinks.version, reason: canary });
  const facts = publicProductFacts(input.productId)!;
  assert.equal(facts.productVersionId, input.productVersionId);
  const plan = facts.plans.filter(item => item.planKey === input.planKey);
  assert.equal(plan.length, 1); assert.equal(plan[0].id, current.id); assert.notEqual(plan[0].id, old.id); assert.equal(plan[0].amount, 27); assert.equal(plan[0].source?.id, source.id); assert.equal(plan[0].checkedAt, '2026-11-01T00:00:00.000Z');
  assert.equal(facts.models[0].model?.versionId, version.id); assert.equal(facts.models[0].checkedAt, null);
  assert.equal(facts.models[0].model?.checkedAt, '2026-11-01T00:00:00.000Z');
  assert.equal(JSON.stringify(facts).includes(canary), false);
  assert.equal(JSON.stringify(getSuite(suite.id, suite.version)), frozenBefore);
  assert.equal(publicProductFacts('unknown-product'), undefined);

  const product = CATALOG.products.find(item => item.id === input.productId)!;
  saveEntity(admin, { kind: 'product', entity: { ...product, summary: `${product.summary} 本地隔离版本修订。` }, expectedVersion: 1, status: 'published' });
  const newer = publicProductFacts(input.productId)!;
  assert.notEqual(newer.productVersionId, input.productVersionId);
  assert.equal(newer.plans.some(item => item.id === current.id), false);
  assert.equal(newer.models[0].relation, 'unknown'); assert.equal(newer.models[0].model, null);
  assert.equal(JSON.stringify(getSuite(suite.id, suite.version)), frozenBefore);
});
