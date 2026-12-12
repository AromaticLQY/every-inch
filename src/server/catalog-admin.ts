import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { Source, User } from '../lib/domain.ts';
import type { CatalogAdminData, CatalogModel, CatalogModelVersion, CatalogPlan, CatalogProductModels, PublicCatalogSource, PublicProductFacts } from '../lib/catalog-admin-types.ts';
import { db, transaction } from './db.ts';
import { assert } from './errors.ts';
import { audit, initializeCatalog, now, requireWritable } from './repository.ts';
import { checkedUrl } from './security.ts';

type RevisionKind = 'model' | 'model_version' | 'plan' | 'model_links';
const id = z.string().regex(/^[a-z0-9][a-z0-9-]{1,100}$/);
const nullableText = (max: number) => z.string().trim().min(1).max(max).nullable().optional().default(null);
const date = z.string().refine(value => {
  if (!/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z)?$/.test(value) || !Number.isFinite(Date.parse(value))) return false;
  const normalized = new Date(value).toISOString();
  return normalized.slice(0, 10) === value.slice(0, 10) && (value.length === 10 || normalized.slice(11, 19) === value.slice(11, 19));
}, '需要有效 ISO 日期').nullable().optional().default(null).transform(value => value === null ? null : new Date(value).toISOString());
const verification = z.enum(['unverified', 'vendor_claim', 'stale']).optional().default('unverified');
const common = { expectedVersion: z.number().int().nonnegative(), reason: z.string().trim().min(5).max(1000) };
const provenance = { verification, sourceId: id.nullable().optional().default(null), sourceUrl: nullableText(2000), checkedAt: date };
const modelSchema = z.object({ ...common, ...provenance, id, name: z.string().trim().min(1).max(200), publisher: nullableText(200), canonicalUrl: nullableText(2000) }).strict();
const versionSchema = z.object({ ...common, ...provenance, id, modelId: id, versionLabel: z.string().trim().min(1).max(200), releasedAt: date, notes: z.string().trim().max(3000).optional().default('') }).strict();
const planSchema = z.object({
  ...common, productId: id, productVersionId: z.string().min(1).max(200), planKey: id,
  displayName: nullableText(200), status: z.enum(['unresolved', 'identified', 'retired']), pricingText: z.string().trim().min(1).max(3000),
  amount: z.number().finite().nonnegative().max(1_000_000_000).nullable().optional().default(null), currency: z.string().regex(/^[A-Z]{3}$/).nullable().optional().default(null),
  billingPeriod: z.enum(['unknown', 'month', 'year', 'usage', 'one_time']), billingUnit: nullableText(200), freeTier: nullableText(1000),
  sourceId: id.nullable().optional().default(null), sourceUrl: nullableText(2000), checkedAt: date, validFrom: date, validTo: date,
}).strict();
const linkSchema = z.object({ modelVersionId: id.nullable(), relation: z.enum(['unknown', 'claimed', 'confirmed']), sourceId: id.nullable(), sourceUrl: z.string().min(1).max(2000).nullable(), note: z.string().trim().min(5).max(2000) }).strict();
const linksSchema = z.object({ ...common, productVersionId: z.string().min(1).max(200), links: z.array(linkSchema).min(1).max(10) }).strict();

function validated<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  assert(result.success, 422, 'INVALID_CATALOG_RECORD', '模型、套餐或映射字段不合法，请检查必填字段、日期与版本。');
  return result.data;
}
function editor(actor: User, writable: boolean): void {
  if (writable) requireWritable();
  const row = db().prepare('SELECT role FROM users WHERE id=?').get(actor.id);
  assert(row && (row.role === 'editor' || row.role === 'admin'), 403, 'FORBIDDEN', '模型与套餐维护需要编辑权限。');
  initializeCatalog();
}
function revision(kind: RevisionKind, entityId: string): number {
  return Number(db().prepare('SELECT COALESCE(MAX(revision),0) revision FROM catalog_admin_revisions WHERE kind=? AND entity_id=?').get(kind, entityId)?.revision);
}
function expect(actual: number, expected: number): void {
  assert(actual === expected, 409, 'VERSION_CONFLICT', '资料已被更新，请刷新后再提交；本次编辑未覆盖新版本。');
}
function sourceUrl(sourceId: string | null, raw: string | null, checkedAt?: string | null): string | null {
  assert(Boolean(sourceId) === Boolean(raw), 422, 'SOURCE_BINDING_REQUIRED', '来源与出处链接需同时填写，未知时同时留空。');
  if (!sourceId || !raw) {
    assert(!checkedAt, 422, 'CHECK_DATE_WITHOUT_SOURCE', '未绑定来源时不能填写已核验日期。');
    return null;
  }
  const row = db().prepare('SELECT body FROM sources WHERE id=?').get(sourceId);
  assert(row, 422, 'UNKNOWN_SOURCE', '来源未登记。');
  const source = JSON.parse(String(row.body)) as Source;
  assert(source.active, 422, 'SOURCE_DISABLED', '来源已停用，请选择有效出处。');
  return checkedUrl(raw, source.allowHosts).href;
}
function validateProvenance(input: { verification: string; sourceId: string | null; sourceUrl: string | null; checkedAt: string | null }): string | null {
  const url = sourceUrl(input.sourceId, input.sourceUrl, input.checkedAt);
  assert(!url || input.checkedAt, 422, 'SOURCE_CHECK_DATE_REQUIRED', '填写出处时需记录实际核验日期。');
  assert(input.verification !== 'vendor_claim' || (url && input.checkedAt), 422, 'MODEL_SOURCE_REQUIRED', '官方主张需有登记来源、原文链接和核验日期。');
  return url;
}
function identityUrl(raw: string | null): string | null {
  if (!raw) return null;
  let url: URL;
  try { url = new URL(raw); } catch { assert(false, 422, 'INVALID_URL', '模型主页需为有效 HTTPS 链接。'); }
  assert(url.hostname.includes('.') && !/(?:^|\.)(?:localhost|local|internal|invalid|test)$/.test(url.hostname), 422, 'UNSAFE_URL', '模型主页需使用公开域名。');
  return checkedUrl(raw, [url.hostname.toLowerCase()]).href;
}
function affectedProducts(modelId?: string, modelVersionId?: string): string[] {
  if (modelVersionId) return db().prepare('SELECT DISTINCT v.product_id FROM product_model_links l JOIN product_versions v ON v.id=l.product_version_id WHERE l.model_version_id=?').all(modelVersionId).map(row => String(row.product_id));
  return db().prepare('SELECT DISTINCT v.product_id FROM product_model_links l JOIN product_versions v ON v.id=l.product_version_id JOIN model_versions m ON m.id=l.model_version_id WHERE m.model_id=?').all(modelId!).map(row => String(row.product_id));
}
function record(actor: User, kind: RevisionKind, entityId: string, current: number, snapshot: unknown, reason: string, productIds: string[]): void {
  const time = now(), next = current + 1;
  db().prepare('INSERT INTO catalog_admin_revisions VALUES(?,?,?,?,?,?)').run(kind, entityId, next, JSON.stringify(snapshot), actor.id, time);
  db().prepare('INSERT INTO catalog_changes VALUES(?,?,?,?,?,?,?,?)').run(randomUUID(), kind, entityId, productIds.length === 1 ? productIds[0] : null, current, next, JSON.stringify({ affectedProductIds: [...new Set(productIds)], reason }), time);
  audit(actor.id, `catalog.${kind}.version`, kind, entityId, { version: current }, { version: next, reason });
}
function latest<T>(kind: RevisionKind, entityId: string): T | undefined {
  const row = db().prepare('SELECT snapshot FROM catalog_admin_revisions WHERE kind=? AND entity_id=? ORDER BY revision DESC LIMIT 1').get(kind, entityId);
  return row ? JSON.parse(String(row.snapshot)) as T : undefined;
}

export function saveModel(actor: User, raw: unknown): CatalogModel {
  editor(actor, true); const input = validated(modelSchema, raw);
  return transaction(() => {
    const current = revision('model', input.id); expect(current, input.expectedVersion);
    const url = validateProvenance(input), time = now();
    const model: CatalogModel = { id: input.id, name: input.name, publisher: input.publisher, canonicalUrl: identityUrl(input.canonicalUrl), verification: input.verification, sourceId: input.sourceId, sourceUrl: url, checkedAt: input.checkedAt, revision: current + 1 };
    db().prepare('INSERT INTO models VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,publisher=excluded.publisher,canonical_url=excluded.canonical_url,updated_at=excluded.updated_at').run(model.id, model.name, model.publisher, model.canonicalUrl, time, time);
    record(actor, 'model', model.id, current, model, input.reason, affectedProducts(model.id));
    return model;
  });
}

/** A model's semantic version identity is fixed; editorial corrections append a catalog revision. */
export function saveModelVersion(actor: User, raw: unknown): CatalogModelVersion {
  editor(actor, true); const input = validated(versionSchema, raw);
  return transaction(() => {
    assert(db().prepare('SELECT id FROM models WHERE id=?').get(input.modelId), 422, 'UNKNOWN_MODEL', '请先登记模型身份。');
    const current = revision('model_version', input.id); expect(current, input.expectedVersion);
    const old = db().prepare('SELECT model_id,version_label FROM model_versions WHERE id=?').get(input.id);
    assert(!old || (old.model_id === input.modelId && old.version_label === input.versionLabel), 422, 'MODEL_VERSION_IDENTITY_FIXED', '已有模型版本的身份和版本名称不能改写，请新建版本。');
    const duplicate = db().prepare('SELECT id FROM model_versions WHERE model_id=? AND version_label=? AND id!=?').get(input.modelId, input.versionLabel, input.id);
    assert(!duplicate, 409, 'MODEL_VERSION_EXISTS', '该模型版本已登记，请编辑已有记录。');
    const url = validateProvenance(input), time = now();
    const result: CatalogModelVersion = { id: input.id, modelId: input.modelId, versionLabel: input.versionLabel, verification: input.verification, sourceId: input.sourceId, sourceUrl: url, checkedAt: input.checkedAt, releasedAt: input.releasedAt, notes: input.notes, revision: current + 1 };
    db().prepare('INSERT INTO model_versions VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET source_id=excluded.source_id,verification=excluded.verification,released_at=excluded.released_at,body=excluded.body,updated_at=excluded.updated_at').run(result.id, result.modelId, result.versionLabel, result.sourceId, result.verification, result.releasedAt, JSON.stringify(result), time, time);
    db().prepare('INSERT INTO model_version_metadata VALUES(?,?,?) ON CONFLICT(model_version_id) DO UPDATE SET source_url=excluded.source_url,checked_at=excluded.checked_at').run(result.id, url, result.checkedAt);
    record(actor, 'model_version', result.id, current, result, input.reason, affectedProducts(undefined, result.id));
    return result;
  });
}

/** A quote is never overwritten: each correction, price change or retirement creates a new plan row. */
export function savePlan(actor: User, raw: unknown): CatalogPlan {
  editor(actor, true); const input = validated(planSchema, raw);
  return transaction(() => {
    const product = db().prepare('SELECT product_id FROM product_versions WHERE id=?').get(input.productVersionId);
    assert(product && product.product_id === input.productId, 422, 'PRODUCT_VERSION_MISMATCH', '产品版本不属于所选产品。');
    const current = Number(db().prepare('SELECT COALESCE(MAX(version),0) version FROM plans WHERE product_id=? AND plan_key=?').get(input.productId, input.planKey)?.version); expect(current, input.expectedVersion);
    const url = sourceUrl(input.sourceId, input.sourceUrl, input.checkedAt);
    assert(!url || input.checkedAt, 422, 'SOURCE_CHECK_DATE_REQUIRED', '价格出处需有实际核验日期。');
    assert(input.status === 'unresolved' || (input.displayName && url && input.checkedAt), 422, 'PLAN_SOURCE_REQUIRED', '确认或退役套餐需有名称、登记来源、链接与核验日期。');
    assert(input.amount === null || (input.currency && input.billingPeriod !== 'unknown'), 422, 'PRICE_BASIS_REQUIRED', '金额需同时记录币种和明确计费周期。');
    assert(input.billingPeriod !== 'usage' || input.billingUnit, 422, 'BILLING_UNIT_REQUIRED', '按量价格需说明计费单位，例如每百万输入 token。');
    assert(input.billingPeriod === 'usage' || !input.billingUnit, 422, 'UNEXPECTED_BILLING_UNIT', '仅按量计费填写单位。');
    assert(!input.validFrom || !input.validTo || Date.parse(input.validTo) >= Date.parse(input.validFrom), 422, 'INVALID_PRICE_DATES', '失效日期不能早于生效日期。');
    const next = current + 1, time = now();
    const result: CatalogPlan = { id: randomUUID(), productId: input.productId, productVersionId: input.productVersionId, planKey: input.planKey, version: next, displayName: input.displayName, status: input.status, pricingText: input.pricingText, amount: input.amount, currency: input.currency, billingPeriod: input.billingPeriod, billingUnit: input.billingUnit, freeTier: input.freeTier, sourceId: input.sourceId, sourceUrl: url, checkedAt: input.checkedAt, validFrom: input.validFrom, validTo: input.validTo };
    db().prepare('INSERT INTO plans VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').run(result.id, result.productId, result.productVersionId, result.planKey, result.version, result.displayName, result.status, result.pricingText, result.amount, result.currency, result.freeTier, result.sourceId, result.checkedAt, result.validFrom, result.validTo, time, time);
    db().prepare('INSERT INTO plan_metadata VALUES(?,?,?,?)').run(result.id, result.sourceUrl, result.billingPeriod, result.billingUnit);
    // Plan revision identity is the stable product+plan key, even when the product snapshot changes.
    record(actor, 'plan', `${input.productId}:${input.planKey}`, current, result, input.reason, [input.productId]);
    return result;
  });
}

export function replaceProductModels(actor: User, raw: unknown): CatalogProductModels {
  editor(actor, true); const input = validated(linksSchema, raw);
  return transaction(() => {
    const product = db().prepare('SELECT product_id FROM product_versions WHERE id=?').get(input.productVersionId);
    assert(product, 422, 'UNKNOWN_PRODUCT_VERSION', '产品版本不存在。');
    const current = revision('model_links', input.productVersionId); expect(current, input.expectedVersion);
    const unknown = input.links.filter(link => link.relation === 'unknown');
    assert(!unknown.length || input.links.length === 1, 422, 'UNKNOWN_LINK_EXCLUSIVE', '模型未知时只保存未知关系，不能同时声明已知模型。');
    const ids = new Set<string>();
    const links = input.links.map(link => {
      if (link.relation === 'unknown') {
        assert(link.modelVersionId === null && link.sourceId === null && link.sourceUrl === null, 422, 'UNKNOWN_MODEL_LINK', '未知关系不能填写猜测的模型或确认来源。');
        return link;
      }
      assert(link.modelVersionId && db().prepare('SELECT id FROM model_versions WHERE id=?').get(link.modelVersionId), 422, 'UNKNOWN_MODEL_VERSION', '映射需使用已登记的模型版本。');
      assert(!ids.has(link.modelVersionId), 422, 'DUPLICATE_MODEL_LINK', '同一模型版本不能重复映射。'); ids.add(link.modelVersionId);
      const url = sourceUrl(link.sourceId, link.sourceUrl);
      assert(url, 422, 'MODEL_LINK_SOURCE_REQUIRED', '声明或确认产品模型关系需绑定原文出处。');
      return { ...link, sourceUrl: url };
    });
    const time = now(), result: CatalogProductModels = { productVersionId: input.productVersionId, version: current + 1, links };
    // The revision snapshot retains every prior mapping; this table is only the current projection.
    db().prepare('DELETE FROM product_model_links WHERE product_version_id=?').run(input.productVersionId);
    for (const link of links) db().prepare('INSERT INTO product_model_links VALUES(?,?,?,?,?,?,?,?)').run(randomUUID(), input.productVersionId, link.modelVersionId, link.relation, link.sourceId, link.note, time, time);
    record(actor, 'model_links', input.productVersionId, current, result, input.reason, [String(product.product_id)]);
    return result;
  });
}

export function getCatalogHistory(actor: User, kind: RevisionKind, entityId: string) {
  editor(actor, false);
  assert(['model', 'model_version', 'plan', 'model_links'].includes(kind), 422, 'INVALID_CATALOG_KIND', '未知资料类型。');
  return db().prepare('SELECT revision,snapshot,actor_id,created_at FROM catalog_admin_revisions WHERE kind=? AND entity_id=? ORDER BY revision DESC LIMIT 100').all(kind, entityId).map(row => ({ revision: Number(row.revision), snapshot: JSON.parse(String(row.snapshot)) as unknown, actorId: String(row.actor_id), createdAt: String(row.created_at) }));
}

export function listCatalogAdmin(actor: User): CatalogAdminData {
  editor(actor, false); const d = db();
  const products = d.prepare('SELECT id,name FROM products ORDER BY name').all().map(row => ({ id: String(row.id), name: String(row.name), versions: d.prepare('SELECT id,version,created_at FROM product_versions WHERE product_id=? ORDER BY created_at DESC,id').all(String(row.id)).map(v => ({ id: String(v.id), version: String(v.version), createdAt: String(v.created_at) })) }));
  const sources = d.prepare('SELECT body FROM sources ORDER BY id').all().map(row => { const s = JSON.parse(String(row.body)) as Source; return { id: s.id, name: s.name, url: s.url, allowHosts: s.allowHosts }; });
  const models = d.prepare('SELECT * FROM models ORDER BY name').all().map(row => latest<CatalogModel>('model', String(row.id)) ?? ({ id: String(row.id), name: String(row.name), publisher: row.publisher === null ? null : String(row.publisher), canonicalUrl: row.canonical_url === null ? null : String(row.canonical_url), verification: 'unverified', sourceId: null, sourceUrl: null, checkedAt: null, revision: 0 } satisfies CatalogModel));
  const modelVersions = d.prepare('SELECT * FROM model_versions ORDER BY model_id,created_at DESC,id').all().map(row => latest<CatalogModelVersion>('model_version', String(row.id)) ?? ({ id: String(row.id), modelId: String(row.model_id), versionLabel: String(row.version_label), verification: row.verification === 'vendor_claim' || row.verification === 'stale' ? row.verification : 'unverified', sourceId: row.source_id === null ? null : String(row.source_id), sourceUrl: null, checkedAt: null, releasedAt: row.released_at === null ? null : String(row.released_at), notes: '', revision: 0 } satisfies CatalogModelVersion));
  const plans: CatalogPlan[] = d.prepare('SELECT p.*,m.source_url,m.billing_period,m.billing_unit FROM plans p LEFT JOIN plan_metadata m ON m.plan_id=p.id ORDER BY p.product_id,p.plan_key,p.version DESC').all().map(row => ({ id: String(row.id), productId: String(row.product_id), productVersionId: String(row.product_version_id), planKey: String(row.plan_key), version: Number(row.version), displayName: row.display_name === null ? null : String(row.display_name), status: row.status as CatalogPlan['status'], pricingText: String(row.pricing_text), amount: row.amount === null ? null : Number(row.amount), currency: row.currency === null ? null : String(row.currency), billingPeriod: (row.billing_period ?? 'unknown') as CatalogPlan['billingPeriod'], billingUnit: row.billing_unit == null ? null : String(row.billing_unit), freeTier: row.free_tier === null ? null : String(row.free_tier), sourceId: row.source_id === null ? null : String(row.source_id), sourceUrl: row.source_url == null ? null : String(row.source_url), checkedAt: row.checked_at === null ? null : String(row.checked_at), validFrom: row.valid_from === null ? null : String(row.valid_from), validTo: row.valid_to === null ? null : String(row.valid_to) }));
  const links = products.flatMap(product => product.versions.map(version => latest<CatalogProductModels>('model_links', version.id) ?? ({ productVersionId: version.id, version: 0, links: d.prepare('SELECT model_version_id,relation,source_id,note FROM product_model_links WHERE product_version_id=? ORDER BY id').all(version.id).map(row => ({ modelVersionId: row.model_version_id === null ? null : String(row.model_version_id), relation: row.relation as 'unknown' | 'claimed' | 'confirmed', sourceId: row.source_id === null ? null : String(row.source_id), sourceUrl: null, note: String(row.note) })) })));
  return { products, sources, models, modelVersions, plans, links };
}

/** Explicit public projection; do not return catalog-admin snapshots or private editorial notes. */
export function publicProductFacts(productId: string): PublicProductFacts | undefined {
  initializeCatalog(); const d = db();
  const product = d.prepare('SELECT id FROM products WHERE id=? OR slug=?').get(productId, productId);
  if (!product) return undefined;
  // product_versions are only appended when the product's public projection is saved.
  // rowid resolves same-millisecond saves without treating semantic labels as sortable numbers.
  const version = d.prepare('SELECT id,version FROM product_versions WHERE product_id=? ORDER BY rowid DESC LIMIT 1').get(String(product.id));
  if (!version) return undefined;
  const publicSource = (sourceId: string | null, locator: string | null): PublicCatalogSource | null => {
    if (!sourceId) return null;
    const row = d.prepare('SELECT body FROM sources WHERE id=?').get(sourceId);
    if (!row) return null;
    const source = JSON.parse(String(row.body)) as Source;
    return { id: source.id, name: source.name, url: locator ?? source.url };
  };
  const plans: PublicProductFacts['plans'] = d.prepare('SELECT p.*,m.source_url,m.billing_period,m.billing_unit FROM plans p LEFT JOIN plan_metadata m ON m.plan_id=p.id WHERE p.product_version_id=? AND NOT EXISTS(SELECT 1 FROM plans newer WHERE newer.product_version_id=p.product_version_id AND newer.plan_key=p.plan_key AND newer.version>p.version) ORDER BY p.plan_key').all(String(version.id)).map(row => ({
    id: String(row.id), planKey: String(row.plan_key), version: Number(row.version), displayName: row.display_name === null ? null : String(row.display_name), status: row.status as CatalogPlan['status'], pricingText: String(row.pricing_text), amount: row.amount === null ? null : Number(row.amount), currency: row.currency === null ? null : String(row.currency), billingPeriod: (row.billing_period ?? 'unknown') as CatalogPlan['billingPeriod'], billingUnit: row.billing_unit == null ? null : String(row.billing_unit), freeTier: row.free_tier === null ? null : String(row.free_tier), source: publicSource(row.source_id === null ? null : String(row.source_id), row.source_url == null ? null : String(row.source_url)), checkedAt: row.checked_at === null ? null : String(row.checked_at), validFrom: row.valid_from === null ? null : String(row.valid_from), validTo: row.valid_to === null ? null : String(row.valid_to),
  }));
  const maintained = latest<CatalogProductModels>('model_links', String(version.id));
  const links = maintained?.links ?? d.prepare('SELECT model_version_id,relation,source_id FROM product_model_links WHERE product_version_id=? ORDER BY id').all(String(version.id)).map(row => ({ modelVersionId: row.model_version_id === null ? null : String(row.model_version_id), relation: row.relation as 'unknown' | 'claimed' | 'confirmed', sourceId: row.source_id === null ? null : String(row.source_id), sourceUrl: null }));
  const models: PublicProductFacts['models'] = links.map(link => {
    const row = link.modelVersionId ? d.prepare('SELECT v.*,m.name,m.publisher,meta.source_url,meta.checked_at FROM model_versions v JOIN models m ON m.id=v.model_id LEFT JOIN model_version_metadata meta ON meta.model_version_id=v.id WHERE v.id=?').get(link.modelVersionId) : undefined;
    return {
      relation: link.relation, source: publicSource(link.sourceId, link.sourceUrl), checkedAt: null,
      model: row ? { id: String(row.model_id), name: String(row.name), publisher: row.publisher === null ? null : String(row.publisher), versionId: String(row.id), versionLabel: String(row.version_label), verification: row.verification === 'vendor_claim' || row.verification === 'stale' ? row.verification : 'unverified', source: publicSource(row.source_id === null ? null : String(row.source_id), row.source_url == null ? null : String(row.source_url)), checkedAt: row.checked_at == null ? null : String(row.checked_at), releasedAt: row.released_at === null ? null : String(row.released_at) } : null,
    };
  });
  return { productId: String(product.id), productVersionId: String(version.id), productVersionLabel: String(version.version), plans, models };
}
