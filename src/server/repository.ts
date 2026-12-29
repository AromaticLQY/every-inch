import { checkRevisionContent, revisionContentFingerprint } from './revision-content.ts';
import { createHash, randomUUID } from 'node:crypto';
import { CATALOG } from '../../content/catalog.ts';
import type { Catalog, EvaluationSuite, Method, Source, Trial, Update, User } from '../lib/domain.ts';
import { seedRelations, syncTrialSteps } from './seed-relations.ts';
import { db, parse, transaction } from './db.ts';
import { AppError, assert } from './errors.ts';
import { checkedUrl } from './security.ts';
export function hash(value: unknown) { return createHash('sha256').update(typeof value === 'string' ? value : JSON.stringify(value)).digest('hex'); }
export function now() { return new Date().toISOString(); }
export function audit(actorId: string | null, action: string, type: string, id: string, before: unknown = null, after: unknown = null) { db().prepare('INSERT INTO audit_logs VALUES(?,?,?,?,?,?,?,?,?)').run(randomUUID(), actorId, action, type, id, before === null ? null : JSON.stringify(before), after === null ? null : JSON.stringify(after), randomUUID(), now()); }
function insertTools(sources: Catalog['sources'], products: Catalog['products']) {
    const d = db(), time = now();
    for (const s of sources)
        d.prepare('INSERT OR IGNORE INTO sources VALUES(?,?,?,?,?)').run(s.id, s.url, JSON.stringify(s), time, time);
    for (const p of products) {
        d.prepare('INSERT OR IGNORE INTO products VALUES(?,?,?,?,?,?)').run(p.id, p.slug, p.name, JSON.stringify(p), time, time);
        d.prepare('INSERT OR IGNORE INTO product_versions VALUES(?,?,?,?,?)').run(`${p.id}-initial`, p.id, 'unverified-catalog-snapshot', JSON.stringify(p), time);
        d.prepare('INSERT OR IGNORE INTO entity_revisions VALUES(?,?,?,?,?,?,?)').run('product', p.id, 1, 'published', JSON.stringify(p), null, time);
    }
}
/** 编辑没碰过的工具，才跟着目录走：每一版都是目录写进去的，现在的内容也和最后一版一个字不差。 */
function outdatedTools(): Catalog['products'] {
    const d = db();
    return CATALOG.products.filter(item => {
        const row = d.prepare('SELECT body FROM products WHERE id=?').get(item.id), versions = d.prepare("SELECT body,actor_id FROM entity_revisions WHERE kind='product' AND entity_id=? ORDER BY version DESC").all(item.id);
        return row && versions.length > 0 && versions.every(entry => entry.actor_id === null) && row.body === versions[0].body && row.body !== JSON.stringify(item);
    });
}
function refreshTools(products: Catalog['products']) {
    const d = db(), time = now();
    for (const p of products) {
        const body = JSON.stringify(p), version = Number(d.prepare("SELECT MAX(version) version FROM entity_revisions WHERE kind='product' AND entity_id=?").get(p.id)!.version) + 1;
        d.prepare('UPDATE products SET slug=?,name=?,body=?,updated_at=? WHERE id=?').run(p.slug, p.name, body, time, p.id);
        d.prepare('INSERT INTO product_versions VALUES(?,?,?,?,?)').run(`${p.id}-v${version}`, p.id, String(version), body, time);
        d.prepare('INSERT INTO entity_revisions VALUES(?,?,?,?,?,?,?)').run('product', p.id, version, 'published', body, null, time);
    }
}
/** 地址已经被编辑占了的那条不写，不去动编辑的东西。 */
function insertUpdates(updates: Catalog['updates']) {
    const d = db(), time = now();
    for (const item of updates)
        if (d.prepare('INSERT OR IGNORE INTO content_items VALUES(?,?,?,?,?,?,?,?)').run(item.id, item.slug, item.sourceId, item.status, 1, JSON.stringify(item), time, time).changes)
            d.prepare('INSERT OR IGNORE INTO content_versions VALUES(?,?,?,?,?,?)').run(item.id, 1, JSON.stringify(item), item.status, null, time);
}
/** 已经在用的数据库，补上后来新增的来源、工具和最近变化，没人改过的工具换成目录里的新说法；编辑改过的一条都不动。 */
let toppedUp: ReturnType<typeof db> | undefined;
function addNewTools() {
    const d = db();
    if (toppedUp === d || d.isTransaction)
        return;
    const known = (table: string) => new Set(d.prepare(`SELECT id FROM ${table}`).all().map(row => String(row.id)));
    const sourceIds = known('sources'), productIds = known('products'), updateIds = known('content_items');
    const sources = CATALOG.sources.filter(item => !sourceIds.has(item.id)), products = CATALOG.products.filter(item => !productIds.has(item.id)), updates = CATALOG.updates.filter(item => !updateIds.has(item.id));
    const outdated = outdatedTools();
    if (sources.length + products.length + updates.length + outdated.length > 0)
        transaction(() => { insertTools(sources, products); insertUpdates(updates); refreshTools(outdated); seedRelations(CATALOG); });
    toppedUp = d;
}
export function initializeCatalog() {
    const d = db(), time = now();
    if (d.prepare('SELECT id FROM catalog_seed WHERE id=?').get('initial'))
        return addNewTools();
    transaction(() => {
        if (d.prepare('SELECT id FROM catalog_seed WHERE id=?').get('initial'))
            return;
        for (const s of CATALOG.scenarios)
            d.prepare('INSERT OR IGNORE INTO scenarios VALUES(?,?,?,?,?,?)').run(s.id, s.slug, s.title, JSON.stringify(s), time, time);
        for (const t of CATALOG.tasks)
            d.prepare('INSERT OR IGNORE INTO tasks VALUES(?,?,?,?,?,?,?)').run(t.id, t.slug, t.scenarioId, t.title, JSON.stringify(t), time, time);
        insertTools(CATALOG.sources, CATALOG.products);
        for (const m of CATALOG.methods) {
            d.prepare('INSERT OR IGNORE INTO methods VALUES(?,?,?,?,?,?,?,?)').run(m.id, m.slug, m.taskId, m.version, 'published', JSON.stringify(m), time, time);
            d.prepare('INSERT OR IGNORE INTO workflow_versions VALUES(?,?,?,?,?)').run(m.id, m.version, JSON.stringify(m), hash(m), time);
            for (const pid of m.productIds)
                d.prepare('INSERT OR IGNORE INTO method_products VALUES(?,?)').run(m.id, pid);
            for (const c of m.claims)
                for (const sid of c.sourceIds)
                    d.prepare('INSERT OR IGNORE INTO method_sources VALUES(?,?,?)').run(m.id, sid, c.text);
        }
        for (const s of CATALOG.skills)
            d.prepare('INSERT OR IGNORE INTO skills VALUES(?,?,?,?,?)').run(s.id, s.slug, JSON.stringify(s), time, time);
        for (const suite of CATALOG.suites)
            insertSuite(suite);
        for (const [kind, items] of Object.entries({ scenario: CATALOG.scenarios, task: CATALOG.tasks, method: CATALOG.methods, skill: CATALOG.skills }))
            for (const entity of items)
                d.prepare('INSERT OR IGNORE INTO entity_revisions VALUES(?,?,?,?,?,?,?)').run(kind, entity.id, 'version' in entity ? Number(entity.version) : 1, 'published', JSON.stringify(entity), null, time);
        insertUpdates(CATALOG.updates);
        seedRelations(CATALOG);
        d.prepare('INSERT INTO catalog_seed VALUES(?,?,?)').run('initial', hash(CATALOG), time);
    });
}
function all<T>(table: string, where = ''): T[] { return db().prepare(`SELECT body FROM ${table} ${where}`).all().map(r => JSON.parse(String(r.body)) as T); }
// One bounded, serialized snapshot. Every caller receives its own objects; private
// fields are still sanitized by publicCatalog/publicSuite at the public boundary.
let catalogSnapshot: { connection: ReturnType<typeof db>; version: string; json: string } | undefined;
const MAX_CATALOG_CACHE_BYTES = 4 * 1024 * 1024;
function catalogVersion() {
    const d = db();
    return `${d.prepare('PRAGMA data_version').get()!.data_version}:${d.prepare('SELECT total_changes() AS changes').get()!.changes}`;
}
function loadCatalog(): Catalog {
    return { scenarios: all('scenarios'), tasks: all('tasks'), sources: all('sources'), products: all('products'), methods: all('methods', "WHERE status='published'"), skills: all('skills'), suites: all('eval_suites'), updates: publicUpdates() };
}
export function readCatalog(): Catalog {
    initializeCatalog();
    const connection = db();
    // Never cache an uncommitted view: SQLite total_changes does not roll back.
    if (connection.isTransaction) {
        catalogSnapshot = undefined;
        return loadCatalog();
    }
    const version = catalogVersion();
    if (catalogSnapshot?.connection === connection && catalogSnapshot.version === version)
        return JSON.parse(catalogSnapshot.json) as Catalog;
    catalogSnapshot = undefined;
    // A read transaction keeps all entities in the same database snapshot without
    // taking the writer lock. A concurrent commit causes the next read to refresh.
    connection.exec('BEGIN');
    try {
        const readVersion = catalogVersion();
        const value = loadCatalog();
        const json = JSON.stringify(value);
        connection.exec('COMMIT');
        if (Buffer.byteLength(json, 'utf8') <= MAX_CATALOG_CACHE_BYTES)
            catalogSnapshot = { connection, version: readVersion, json };
        return value;
    } catch (error) {
        if (connection.isTransaction) connection.exec('ROLLBACK');
        throw error;
    }
}
function publicUpdates(): Update[] {
    const d = db();
    // Preserve the last valid published version while an editor works on a draft.
    const rows = d.prepare(`SELECT id, CASE WHEN status='published' THEN body ELSE
        (SELECT v.body FROM content_versions v WHERE v.content_id=c.id AND v.status='published' ORDER BY v.version DESC LIMIT 1)
        END AS body FROM content_items c WHERE status NOT IN('archived','rejected')`).all();
    const related = new Map<string, NonNullable<Update['relatedSources']>>();
    for (const row of d.prepare(`SELECT DISTINCT c.content_id,s.source_id,s.canonical_url,l.relation
        FROM source_item_content c JOIN source_item_links l ON l.related_item_id=c.source_item_id
        JOIN source_items s ON s.id=l.source_item_id
        WHERE s.status='deduplicated' AND json_extract(s.body,'$.environment')='live'`).all()) {
        const id = String(row.content_id), entries = related.get(id) ?? [];
        entries.push({ sourceId: String(row.source_id), sourceUrl: String(row.canonical_url), relation: String(row.relation) as 'duplicate' | 'reprint' | 'update', note: '人工归并的参考来源，不构成本站实测。' });
        related.set(id, entries);
    }
    return rows.flatMap(row => row.body ? [{ ...JSON.parse(String(row.body)) as Update, relatedSources: related.get(String(row.id)) ?? [] }] : []);
}

export function getSuite(id: string, version?: number) { initializeCatalog(); return parse<EvaluationSuite>(version ? db().prepare('SELECT body FROM eval_suite_versions WHERE suite_id=? AND version=?').get(id, version) : db().prepare('SELECT body FROM eval_suites WHERE id=? OR slug=?').get(id, id)); }
function insertSuite(suite: EvaluationSuite) { const d = db(), time = now(); d.prepare('INSERT OR IGNORE INTO eval_suites VALUES(?,?,?,?,?,?,?,?)').run(suite.id, suite.slug, suite.taskId, suite.version, JSON.stringify(suite), hash(suite), time, time); d.prepare('INSERT OR IGNORE INTO eval_suite_versions VALUES(?,?,?,?,?)').run(suite.id, suite.version, JSON.stringify(suite), hash(suite), time); for (const c of suite.cases)
    d.prepare('INSERT OR IGNORE INTO eval_cases VALUES(?,?,?,?,?)').run(c.id, suite.id, suite.version, JSON.stringify(c), hash(c.input)); for (const c of suite.candidates)
    d.prepare('INSERT OR IGNORE INTO candidates VALUES(?,?,?,?,?)').run(c.id, suite.id, suite.version, c.productId, JSON.stringify(c)); }
export function saveProtocol(suite: EvaluationSuite, expectedVersion: number, actor: User) {
    initializeCatalog();
    return transaction(() => {
        const old = getSuite(suite.id);
        assert(old, 404, 'NOT_FOUND', '评测协议不存在。');
        assert(old.version === expectedVersion, 409, 'VERSION_CONFLICT', '协议已变化，请刷新后重新编辑。');
        assert(suite.version === old.version + 1, 422, 'INVALID_VERSION', '修改协议必须建立新版本。');
        assert(suite.dimensions.length > 0 && suite.dimensions.every(d => Number.isFinite(d.weight) && d.weight > 0) && Math.abs(suite.dimensions.reduce((n, d) => n + d.weight, 0) - 100) < 0.001, 422, 'INVALID_WEIGHTS', '评分权重必须为正数且合计为 100%。');
        assert(suite.cases.length && suite.candidates.length >= 2, 422, 'INVALID_SUITE', '至少需要一个案例和两个参评对象。');
        insertSuite(suite);
        const protocolHash = hash(suite);
        const frozen = db().prepare('SELECT hash FROM eval_suite_versions WHERE suite_id=? AND version=?').get(suite.id, suite.version);
        assert(frozen?.hash === protocolHash, 409, 'PROTOCOL_VERSION_CONFLICT', '相同版本已有不同冻结协议，请刷新后核对。');
        const result = db().prepare('UPDATE eval_suites SET version=?,body=?,hash=?,updated_at=? WHERE id=? AND version=?').run(suite.version, JSON.stringify(suite), protocolHash, now(), suite.id, expectedVersion);
        assert(Number(result.changes) === 1, 409, 'VERSION_CONFLICT', '协议已变化，请刷新后重新编辑。');
        audit(actor.id, 'protocol.version', 'suite', suite.id, old.version, suite.version);
        return suite;
    });
}
export function listSaved(owner: string) { initializeCatalog(); return db().prepare('SELECT method_id,method_version,snapshot,created_at FROM saved_items WHERE owner_id=? ORDER BY created_at DESC').all(owner).map(r => ({ methodId: r.method_id, methodVersion: r.method_version, method: JSON.parse(String(r.snapshot)) as Method, createdAt: r.created_at })); }
export function getMethodSnapshot(id: string, version?: number) { const current = readCatalog().methods.find(m => m.id === id || m.slug === id); if (!current)
    return undefined; return version ? parse<Method>(db().prepare('SELECT snapshot FROM workflow_versions WHERE method_id=? AND version=?').get(current.id, version), 'snapshot') : current; }
export function saveMethod(owner: string, id: string, version?: number) { const method = getMethodSnapshot(id, version); assert(method, 404, 'NOT_FOUND', '方法不存在。'); db().prepare('INSERT OR IGNORE INTO saved_items VALUES(?,?,?,?,?)').run(owner, method.id, method.version, JSON.stringify(method), now()); return listSaved(owner); }
export function removeSaved(owner: string, id: string) { db().prepare('DELETE FROM saved_items WHERE owner_id=? AND method_id=?').run(owner, id); return listSaved(owner); }
export function listTrials(owner: string) { return db().prepare('SELECT body FROM personal_trials WHERE owner_id=? ORDER BY updated_at DESC').all(owner).map(r => JSON.parse(String(r.body)) as Trial); }
export function getTrial(owner: string, id: string) { return parse<Trial>(db().prepare('SELECT body FROM personal_trials WHERE id=? AND owner_id=?').get(id, owner)); }
export function createTrial(owner: string, methodId: string, conditions: string, version?: number) { const method = getMethodSnapshot(methodId, version); assert(method, 404, 'NOT_FOUND', '方法不存在。'); const time = now(), trial: Trial = { id: randomUUID(), ownerId: owner, methodId: method.id, methodVersion: method.version, title: method.title, status: 'planned', conditions, minutes: null, result: '', steps: {}, createdAt: time, updatedAt: time }; transaction(() => { db().prepare('INSERT INTO personal_trials VALUES(?,?,?,?,?,?,?,?,?)').run(trial.id, owner, method.id, method.version, trial.status, 1, JSON.stringify(trial), time, time); syncTrialSteps(trial); }); return trial; }
export function updateTrial(owner: string, id: string, patch: Partial<Trial> & { expectedUpdatedAt?: string }) {
    return transaction(() => {
        const old = getTrial(owner, id);
        assert(old, 404, 'NOT_FOUND', '这条试用不存在。');
        if (patch.expectedUpdatedAt)
            assert(patch.expectedUpdatedAt === old.updatedAt, 409, 'VERSION_CONFLICT', '试用已被更新，请先刷新。');
        if (patch.steps) {
            const snapshot = getMethodSnapshot(old.methodId, old.methodVersion);
            assert(snapshot && Object.keys(patch.steps).every(id => snapshot.steps.some(step => step.id === id)), 422, 'UNKNOWN_STEP', '步骤不属于保存的方法版本。');
        }
        const value = { ...old, ...patch, id: old.id, ownerId: old.ownerId, methodId: old.methodId, methodVersion: old.methodVersion, createdAt: old.createdAt, updatedAt: new Date(Math.max(Date.now(), Date.parse(old.updatedAt) + 1)).toISOString() };
        delete value.expectedUpdatedAt;
        const result = db().prepare('UPDATE personal_trials SET status=?,body=?,version=version+1,updated_at=? WHERE id=? AND owner_id=? AND updated_at=?').run(value.status, JSON.stringify(value), value.updatedAt, id, owner, old.updatedAt);
        assert(Number(result.changes) === 1, 409, 'VERSION_CONFLICT', '试用已被更新，请先刷新。');
        syncTrialSteps(value);
        return value;
    });
}

export function deleteTrial(owner: string, id: string) { const row = db().prepare('DELETE FROM personal_trials WHERE id=? AND owner_id=?').run(id, owner); assert(Number(row.changes) > 0, 404, 'NOT_FOUND', '这条试用不存在。'); return { deleted: true }; }
export function deletePersonal(owner: string) { transaction(() => { db().prepare('DELETE FROM saved_items WHERE owner_id=?').run(owner); db().prepare('DELETE FROM personal_trials WHERE owner_id=?').run(owner); db().prepare('DELETE FROM mutation_receipts WHERE owner_id=?').run(owner); audit(owner, 'personal.delete', 'user', owner); }); return { deleted: true }; }
export function saveSource(source: Source, actor: User, expectedUpdatedAt?: string) {
    assert(source.url.startsWith('https://') && source.allowHosts.length > 0, 422, 'INVALID_SOURCE', '来源必须使用 HTTPS 并声明允许域名。');
    return transaction(() => {
        const old = db().prepare('SELECT body,updated_at FROM sources WHERE id=?').get(source.id);
        if (old) {
            assert(expectedUpdatedAt, 409, 'SOURCE_VERSION_REQUIRED', '来源已存在，请先重新载入当前配置再保存。');
            assert(expectedUpdatedAt === old.updated_at, 409, 'VERSION_CONFLICT', '来源配置已被另一项操作更新；你的输入未保存，请核对当前版本后重试。');
        } else {
            assert(expectedUpdatedAt === undefined, 409, 'VERSION_CONFLICT', '来源已不存在，请刷新后按新来源创建。');
        }
        const time = old ? new Date(Math.max(Date.now(), Date.parse(String(old.updated_at)) + 1)).toISOString() : now();
        if (old) {
            const result = db().prepare('UPDATE sources SET url=?,body=?,updated_at=? WHERE id=? AND updated_at=?').run(source.url, JSON.stringify(source), time, source.id, expectedUpdatedAt!);
            assert(Number(result.changes) === 1, 409, 'VERSION_CONFLICT', '来源配置已更新，请重新载入。');
        } else {
            db().prepare('INSERT INTO sources(id,url,body,created_at,updated_at) VALUES(?,?,?,?,?)').run(source.id, source.url, JSON.stringify(source), time, time);
        }
        audit(actor.id, 'source.edit', 'source', source.id, old ? {source:parse(old),updatedAt:old.updated_at} : null, {source,updatedAt:time});
        return {...source,updatedAt:time};
    });
}

export function saveContent(item: Omit<Update, 'status'> & { expectedVersion?:number; status:string }, actor:User, revisionAdoption?: { revisionId: string }) {
 const catalog=readCatalog(), source=catalog.sources.find(s=>s.id===item.sourceId);
 assert(source,422,'UNKNOWN_SOURCE','请先登记来源。');
 assert(item.taskIds.length>0&&item.taskIds.every(id=>catalog.tasks.some(t=>t.id===id)),422,'TASK_REQUIRED','请选择有效任务。');
 assert(/[\u3400-\u9fff]/.test(item.title)&&item.title.length<=80,422,'CHINESE_TITLE_REQUIRED','标题需为明确的中文短标题。');
 assert(item.productIds.every(id=>catalog.products.some(p=>p.id===id)),422,'UNKNOWN_PRODUCT','相关产品尚未登记。');
 return transaction(()=>{
  const old=db().prepare('SELECT * FROM content_items WHERE id=?').get(item.id);
  const previous=old?JSON.parse(String(old.body)) as Update:undefined;
  const binding=db().prepare('SELECT source_item_id FROM source_item_content WHERE content_id=?').get(item.id);
  const sourceItemId=item.sourceItemId??previous?.sourceItemId??(binding?String(binding.source_item_id):undefined);
  assert(!previous?.sourceItemId||sourceItemId===previous.sourceItemId,409,'SOURCE_BINDING_LOCKED','已保存的候选来源不能静默改绑。');
  let candidate:Record<string,unknown>|undefined;
  if(sourceItemId){
   candidate=db().prepare('SELECT * FROM source_items WHERE id=?').get(sourceItemId);
   assert(candidate,422,'UNKNOWN_SOURCE_ITEM','来源候选不存在。');
   const origin=JSON.parse(String(candidate.body)) as {environment?:string};
   assert(origin.environment==='live',422,'FIXTURE_CONTENT_BLOCKED','演示或来源环境不明的候选仅供预览，不能转为普通内容草稿。');
   assert(candidate.source_id===item.sourceId,422,'SOURCE_CONTENT_MISMATCH','候选与内容的登记来源不一致。');
  }
  const sourceRevisionId=item.sourceRevisionId??previous?.sourceRevisionId;
  assert((!previous?.sourceRevisionId&&!sourceRevisionId)||sourceRevisionId===previous?.sourceRevisionId||revisionAdoption?.revisionId===sourceRevisionId,409,'REVISION_BINDING_LOCKED','请从来源修订入口建立或切换草稿依据。');
  const sourceUrl=item.status==='archived'&&previous?previous.sourceUrl:checkedUrl(item.sourceUrl,source.allowHosts).href;
  if(sourceRevisionId)checkRevisionContent({...item,sourceItemId,sourceRevisionId,sourceUrl},source,revisionAdoption?.revisionId===sourceRevisionId,item.status==='published'||Boolean(revisionAdoption));
  if(candidate)assert(candidate.canonical_url===sourceUrl,422,'SOURCE_CONTENT_MISMATCH','内容链接必须对应保存的候选原文。');
  const transitions:Record<string,string[]>={draft:['draft','needs_review','rejected','archived'],needs_review:['draft','needs_review','published','rejected','archived'],published:['draft','archived'],archived:['draft'],rejected:['draft']};
  assert(old?transitions[String(old.status)]?.includes(item.status):item.status==='draft',409,'INVALID_CONTENT_TRANSITION','请先保存草稿、提交审核，再发布；修改和撤回保留状态记录。');
  if(old)assert(item.expectedVersion===Number(old.version),409,'VERSION_CONFLICT','内容已变化，请保留输入，刷新核对后再保存。');
  if(item.status==='archived')assert(old&&(old.status==='published'||db().prepare("SELECT 1 FROM content_versions WHERE content_id=? AND status='published' LIMIT 1").get(item.id)),422,'NO_PUBLISHED_VERSION','此内容还没有公开版本，请使用拒绝草稿。');
  if(item.status==='published'){
   assert(item.verification!=='tested',422,'EVIDENCE_REQUIRED','动态编辑不能自行声明已实测；请先完成正式评测。');
   if(candidate)assert(candidate.status==='approved',422,'SOURCE_REVIEW_REQUIRED','请先采纳候选来源，再检查发布内容。');
   if(sourceRevisionId){
    const fingerprint=revisionContentFingerprint({...item,sourceItemId,sourceRevisionId,sourceUrl});
    const approved=db().prepare('SELECT 1 FROM source_revision_approvals WHERE revision_id=? AND content_id=? AND content_fingerprint=? LIMIT 1').get(sourceRevisionId,item.id,fingerprint);
    assert(approved,422,'REVISION_REVIEW_REQUIRED','修订草稿尚未采纳，或内容已改变；请重新核对并采纳来源后发布。');
   }
  }
  const time=now(),version=old?Number(old.version)+1:1,body={...item,sourceItemId,sourceRevisionId,sourceUrl,updatedAt:time};
  delete body.expectedVersion;delete body.relatedSources;
  db().prepare('INSERT INTO content_items VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET slug=excluded.slug,source_id=excluded.source_id,status=excluded.status,version=excluded.version,body=excluded.body,updated_at=excluded.updated_at').run(item.id,item.slug,item.sourceId,item.status,version,JSON.stringify(body),time,time);
  db().prepare('INSERT INTO content_versions VALUES(?,?,?,?,?,?)').run(item.id,version,JSON.stringify(body),item.status,actor.id,time);
  if(sourceItemId){const existing=db().prepare('SELECT content_id FROM source_item_content WHERE source_item_id=?').get(sourceItemId);assert(!existing||existing.content_id===item.id,409,'CONTENT_ALREADY_LINKED','候选已绑定另一份内容，不能重复生成。');db().prepare('INSERT OR IGNORE INTO source_item_content VALUES(?,?,?,?)').run(sourceItemId,item.id,actor.id,time);}
  audit(actor.id,`content.${item.status}`,'content',item.id,old?Number(old.version):null,version);
  return {...body,version};
 });
}

export function requireWritable() { if (process.env.EVERY_INCH_READONLY_DEMO === '1' || process.env.VERCEL)
    throw new AppError(503, 'READ_ONLY_PREVIEW', '此预览不含持久数据库，写入已关闭。请在本地持久环境运行。'); }
