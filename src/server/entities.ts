import type { Catalog, Method, Product, Scenario, Skill, Task, User } from '../lib/domain.ts';
import { validateCatalog } from '../lib/catalog-validation.ts';
import { seedRelations } from './seed-relations.ts';
import { db, transaction } from './db.ts';
import { assert } from './errors.ts';
import { audit, hash, now, readCatalog } from './repository.ts';
type Kind = 'product' | 'method' | 'skill' | 'task' | 'scenario';
export function saveEntity(actor: User, input: {
    kind: Kind;
    entity: unknown;
    expectedVersion?: number;
    status: 'draft' | 'published';
}) {
    const catalog = readCatalog();
    assert(input.entity && typeof input.entity === 'object' && !Array.isArray(input.entity), 422, 'INVALID_ENTITY', '实体应为 JSON 对象。');
    let entity = input.entity as Record<string, unknown>;
    assert(typeof entity.id === 'string' && /^[a-z0-9][a-z0-9-]{1,100}$/.test(entity.id) && typeof entity.slug === 'string' && /^[a-z0-9][a-z0-9-]{1,100}$/.test(entity.slug), 422, 'INVALID_ID', 'ID 和 slug 只能使用小写字母、数字与连字符。');
    const kinds: Record<Kind, keyof Catalog> = { product: 'products', method: 'methods', skill: 'skills', task: 'tasks', scenario: 'scenarios' };
    assert(input.kind in kinds, 422, 'INVALID_KIND', '未知实体类型。');
    try {
        const collection = kinds[input.kind];
        const verified = validateCatalog({ ...catalog, [collection]: [...(catalog[collection] as {
                    id: string;
                }[]).filter(e => e.id !== entity.id), entity] });
        entity = (verified[collection] as unknown as Record<string, unknown>[]).find(e => e.id === entity.id)!;
    }
    catch {
        assert(false, 422, 'INVALID_ENTITY', '实体字段、来源绑定或关联数据不合法。');
    }
    const old = (catalog[kinds[input.kind]] as {
        id: string;
    }[]).find(e => e.id === entity.id);
    const revision = db().prepare('SELECT MAX(version) version FROM entity_revisions WHERE kind=? AND entity_id=?').get(input.kind, String(entity.id));
    const current = Number(revision?.version || 0);
    assert((input.expectedVersion ?? 0) === current, 409, 'VERSION_CONFLICT', '实体已改变，请刷新后再编辑。');
    const required: Record<Kind, string[]> = { scenario: ['title', 'summary', 'accent'], task: ['scenarioId', 'title', 'summary', 'input', 'output', 'audience', 'difficulty', 'minutes', 'aliases'], product: ['name', 'summary', 'url', 'category', 'languages', 'region', 'access', 'pricing', 'pricingSourceId', 'privacy', 'setup', 'exportFormats', 'modelRelation', 'claims', 'taskIds'], method: ['taskId', 'title', 'summary', 'fit', 'notFit', 'prerequisites', 'productIds', 'input', 'output', 'why', 'steps', 'prompt', 'sample', 'checks', 'stuck', 'alternatives', 'sourceIds', 'claims', 'verification', 'budget', 'language', 'privacy'], skill: ['title', 'kind', 'input', 'output', 'permissions', 'dependencies', 'risk', 'recovery', 'verification', 'sourceIds'] };
    for (const key of required[input.kind])
        assert(entity[key] !== undefined, 422, 'ENTITY_FIELD_REQUIRED', `缺少必需字段：${key}`);
    if (input.kind === 'method') {
        const method = entity as unknown as Method;
        assert(method.steps.length >= 3 && method.steps.length <= 8, 422, 'METHOD_STEPS', '方法需有 3–8 个具体步骤。');
        assert(catalog.tasks.some(t => t.id === method.taskId), 422, 'UNKNOWN_TASK', '任务不存在。');
        assert(method.productIds.every(id => catalog.products.some(p => p.id === id)), 422, 'UNKNOWN_PRODUCT', '关联产品不存在。');
        for (const claim of [...method.claims, ...method.steps.map(s => ({ text: s.action, sourceIds: s.sourceIds, verification: s.verification }))]) {
            assert(claim.verification !== 'tested',422,'TEST_EVIDENCE_REQUIRED','编辑不能自行把步骤或断言标为已实测。');
            assert(claim.verification === 'unverified' || claim.sourceIds.length > 0, 422, 'BARE_CLAIM', '关键断言必须绑定出处或明确标注未验证。');
            assert(claim.sourceIds.every(id => catalog.sources.some(s => s.id === id)), 422, 'UNKNOWN_SOURCE', '断言绑定的来源不存在。');
        }
        assert(method.verification !== 'tested' && method.testedAt === null, 422, 'TEST_EVIDENCE_REQUIRED', '编辑方法不能自行标注已实测；实际测试通过评测记录建立。');
        entity.version = old ? Number((old as Method).version) + 1 : 1;
        entity.updatedAt = now();
    }
    if (input.kind === 'task')
        assert(catalog.scenarios.some(s => s.id === entity.scenarioId), 422, 'UNKNOWN_SCENARIO', '场景不存在。');
    if (input.kind === 'product') {
        const p = entity as unknown as Product;
        assert(p.url.startsWith('https://') && catalog.sources.some(s => s.id === p.pricingSourceId), 422, 'PRODUCT_SOURCE_REQUIRED', '产品需有官网与有效价格来源。');
        for (const c of p.claims) {
            assert(c.verification !== 'tested',422,'TEST_EVIDENCE_REQUIRED','产品能力的实测状态必须来自正式评测证据。');
            assert(c.verification === 'unverified' || (c.sourceIds.length && c.sourceIds.every(id => catalog.sources.some(s => s.id === id))), 422, 'BARE_CLAIM', '能力断言缺少来源。');
        }
    }
    if(input.kind==='skill')assert(entity.verification!=='tested',422,'TEST_EVIDENCE_REQUIRED','编辑技能不能自行声明已实测。');
    const revisionVersion = current + 1, time = now();
    transaction(() => { db().prepare('INSERT INTO entity_revisions VALUES(?,?,?,?,?,?,?)').run(input.kind, String(entity.id), revisionVersion, input.status, JSON.stringify(entity), actor.id, time); if (input.status === 'published') {
        const body = JSON.stringify(entity);
        if (input.kind === 'scenario') {
            const e = entity as unknown as Scenario;
            db().prepare('INSERT INTO scenarios VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET slug=excluded.slug,title=excluded.title,body=excluded.body,updated_at=excluded.updated_at').run(e.id, e.slug, e.title, body, time, time);
        }
        if (input.kind === 'task') {
            const e = entity as unknown as Task;
            db().prepare('INSERT INTO tasks VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET slug=excluded.slug,scenario_id=excluded.scenario_id,title=excluded.title,body=excluded.body,updated_at=excluded.updated_at').run(e.id, e.slug, e.scenarioId, e.title, body, time, time);
        }
        if (input.kind === 'product') {
            const e = entity as unknown as Product;
            db().prepare('INSERT INTO products VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET slug=excluded.slug,name=excluded.name,body=excluded.body,updated_at=excluded.updated_at').run(e.id, e.slug, e.name, body, time, time);
            db().prepare('INSERT INTO product_versions VALUES(?,?,?,?,?)').run(`${e.id}-v${revisionVersion}`, e.id, String(revisionVersion), body, time);
        }
        if (input.kind === 'skill') {
            const e = entity as unknown as Skill;
            db().prepare('INSERT INTO skills VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET slug=excluded.slug,body=excluded.body,updated_at=excluded.updated_at').run(e.id, e.slug, body, time, time);
        }
        if (input.kind === 'method') {
            const e = entity as unknown as Method;
            db().prepare('INSERT INTO methods VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET slug=excluded.slug,task_id=excluded.task_id,version=excluded.version,body=excluded.body,updated_at=excluded.updated_at').run(e.id, e.slug, e.taskId, e.version, 'published', body, time, time);
            db().prepare('INSERT INTO workflow_versions VALUES(?,?,?,?,?)').run(e.id, e.version, body, hash(e), time);
            db().prepare('DELETE FROM method_products WHERE method_id=?').run(e.id);
            for (const id of e.productIds)
                db().prepare('INSERT INTO method_products VALUES(?,?)').run(e.id, id);
            db().prepare('DELETE FROM method_sources WHERE method_id=?').run(e.id);
            for (const claim of e.claims)
                for (const sourceId of claim.sourceIds)
                    db().prepare('INSERT OR IGNORE INTO method_sources VALUES(?,?,?)').run(e.id, sourceId, claim.text);
        }
        seedRelations(readCatalog());
    } audit(actor.id, `entity.${input.status}`, input.kind, String(entity.id), current, revisionVersion); });
    return { kind: input.kind, entity, version: revisionVersion, status: input.status };
}
