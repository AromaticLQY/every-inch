import { z } from 'zod';
import type { Catalog, EvaluationSuite, Method, Source } from '../lib/domain.ts';
import { parseSearchQuery, rankMethods, searchCatalog, SEARCH_KINDS, type SearchKind } from '../lib/search.ts';
import { filterProducts, filterUpdates, filterEvaluations, readDiscoveryQuery } from '../lib/discovery.ts';
import { catalogSchema, validateCatalog } from '../lib/catalog-validation.ts';
import { db, previewMode, transaction } from './db.ts';
import { AppError, assert, errorResponse } from './errors.ts';
import { csrf, currentUser, login, logout, rateLimit, requireUser } from './auth.ts';
import { audit, createTrial, deletePersonal, deleteTrial, getMethodSnapshot, getTrial, hash, initializeCatalog, listSaved, listTrials, now, readCatalog, removeSaved, requireWritable, saveContent, saveMethod, saveProtocol, saveSource, updateTrial } from './repository.ts';
import { compareReport, getEvaluationReport } from './evaluation.ts';
import { createEvaluationJob, getOverview, manualResult, reviewRun } from './execution.ts';
import { enqueue, getJob, requestCancel } from './queue.ts';
import { assetResponse, createAsset } from './assets.ts';
import { checkedUrl } from './security.ts';
import { saveEntity } from './entities.ts';
import { getSourceReview, reviewSourceItem } from './editorial.ts';
import { listCatalogAdmin, getCatalogHistory, saveModel, saveModelVersion, savePlan, replaceProductModels, publicProductFacts } from './catalog-admin.ts';
import { listMaintenanceItems, scanMaintenance, transitionMaintenance } from './maintenance.ts';
import { recordCost, recordLabor, listCosts, listLabor, voidCost, costTotals, laborTotals } from './cost-ledger.ts';
import type { CostInput, LaborInput } from './cost-ledger.ts';
import { getPublications, publicCatalog, saveSuitePublication } from './publication.ts';
import { revalidatePublicResponse } from './public-response.ts';
import { getPublicFreshness, getSourceHealth, getSourceRevisions, reviewSourceRevision, enqueueDueSources } from './source-freshness.ts';
import { getSourceRevisionDraft, createSourceRevisionDraft } from './source-revision-drafts.ts';
const short = z.string().trim().min(1).max(1000), id = z.string().min(1).max(150), strings = z.array(id).max(30);
const ok = (data: unknown, status = 200, headers: Record<string, string> = {}) => Response.json({ data }, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers } });
export async function boundedBody(request: Request, limit: number) { assert(Number(request.headers.get('content-length') || 0) <= limit, 413, 'BODY_TOO_LARGE', '请求内容超过限制。'); const reader = request.body?.getReader(); if (!reader)
    return new Uint8Array(); const chunks: Uint8Array[] = []; let size = 0; try {
    while (true) {
        const item = await reader.read();
        if (item.done)
            break;
        size += item.value.byteLength;
        if (size > limit) {
            await reader.cancel();
            throw new AppError(413, 'BODY_TOO_LARGE', '请求内容超过限制。');
        }
        chunks.push(item.value);
    }
}
finally {
    reader.releaseLock();
} const output = new Uint8Array(size); let offset = 0; for (const chunk of chunks) {
    output.set(chunk, offset);
    offset += chunk.byteLength;
} return output; }
async function body(request: Request) { assert((request.headers.get('content-type') || '').includes('application/json'), 415, 'CONTENT_TYPE', '请使用 JSON 请求。'); assert(Number(request.headers.get('content-length') || 0) <= 250000, 413, 'BODY_TOO_LARGE', '请求内容超过限制。'); const raw = new TextDecoder().decode(await boundedBody(request, 250000)); assert(raw.length <= 250000, 413, 'BODY_TOO_LARGE', '请求内容超过限制。'); try {
    return JSON.parse(raw) as unknown;
}
catch {
    throw new AppError(400, 'INVALID_JSON', 'JSON 格式不正确。');
} }
function checked<T>(schema: z.ZodType<T>, input: unknown) { const result = schema.safeParse(input); if (!result.success)
    throw new AppError(422, 'INVALID_INPUT', '请检查输入字段。', result.error.issues.map(i => ({ path: i.path.join('.'), message: i.message }))); return result.data; }
function paginate<T>(rows: T[], url: URL) { const limit = Number(url.searchParams.get('page_size') || 24), offset = Number(url.searchParams.get('cursor') || 0); assert(Number.isInteger(limit) && limit >= 1 && limit <= 100 && Number.isInteger(offset) && offset >= 0, 400, 'PAGINATION', '分页参数无效。'); return { items: rows.slice(offset, offset + limit), total: rows.length, nextCursor: offset + limit < rows.length ? String(offset + limit) : null }; }
export async function handleApi(request: Request): Promise<Response> {
    return revalidatePublicResponse(request, await handleApiRequest(request));
}
async function handleApiRequest(request: Request): Promise<Response> {
    try {
        initializeCatalog();
        const url = new URL(request.url), parts = url.pathname.replace(/^\/api\//, '').split('/').filter(Boolean);
        if (parts[0] === 'v1')
            parts.shift();
        const method = request.method;
        const [area, resource, key, action] = parts;
        if (area === 'health')
            return ok({ status: 'ok', storage: previewMode() ? 'read-only-preview' : 'sqlite-persistent-local', worker: 'separate-process' });
        if (area === 'freshness' && method === 'GET') return ok(getPublicFreshness());
        if (area === 'auth' && resource === 'session' && method === 'GET')
            return ok({ user: currentUser(request), readOnly: previewMode(), mode: previewMode() ? 'preview' : 'local' });
        if (method !== 'GET' && method !== 'HEAD') {
            requireWritable();
            csrf(request);
            rateLimit(`write:${currentUser(request)?.id ?? 'anonymous'}:${area}`, 100, 60000);
        }
        if (area === 'auth' && resource === 'login' && method === 'POST') {
            const input = checked(z.object({ email: z.string().email().max(200), password: z.string().min(1).max(200) }), await body(request));
            const result = login(input.email, input.password, request);
            return ok(result.user, 200, { 'Set-Cookie': result.cookie });
        }
        if (area === 'auth' && resource === 'logout' && method === 'POST')
            return ok({ signedOut: true }, 200, { 'Set-Cookie': logout(request) });
        if (area === 'evidence' && resource && method === 'GET')
            return assetResponse(resource, currentUser(request));
        if ((area === 'tools' || area === 'products') && resource && key === 'facts' && method === 'GET') {
            const facts=publicProductFacts(resource);
            assert(facts,404,'NOT_FOUND','产品资料不存在。');
            return ok(facts);
        }
        if (area === 'me') {
            const user = requireUser(request);
            if (resource === 'saved') {
                if (method === 'GET')
                    return ok(listSaved(user.id));
                if (method === 'POST') {
                    const v = checked(z.object({ methodId: id, methodVersion: z.number().int().positive().optional() }), await body(request));
                    return ok(saveMethod(user.id, v.methodId, v.methodVersion), 201);
                }
                if (method === 'DELETE') {
                    const v = key ? { methodId: key } : checked(z.object({ methodId: id }), await body(request));
                    return ok(removeSaved(user.id, v.methodId));
                }
            }
            if (resource === 'trials') {
                if (method === 'GET') {
                    if (key) {
                        const trial = getTrial(user.id, key);
                        assert(trial, 404, 'NOT_FOUND', '这条试用不存在。');
                        return ok(trial);
                    }
                    return ok(listTrials(user.id));
                }
                if (method === 'POST') {
                    const v = checked(z.object({ methodId: id, methodVersion: z.number().int().positive().optional(), conditions: z.string().max(5000).default('') }), await body(request));
                    return transaction(() => { const idem = request.headers.get('idempotency-key'); if (idem) {
                        const previous = db().prepare('SELECT response,payload_hash FROM mutation_receipts WHERE owner_id=? AND key=?').get(user.id, idem);
                        if (previous) {
                            assert(previous.payload_hash === hash(v), 409, 'IDEMPOTENCY_CONFLICT', '幂等键已用于不同请求。');
                            return ok(JSON.parse(String(previous.response)), 201);
                        }
                    } const result = createTrial(user.id, v.methodId, v.conditions, v.methodVersion); if (idem)
                        db().prepare('INSERT INTO mutation_receipts VALUES(?,?,?,?,?)').run(user.id, idem, hash(v), JSON.stringify(result), now()); return ok(result, 201); });
                }
                if (method === 'PATCH' && key) {
                    const v = checked(z.object({ status: z.enum(['planned', 'in_progress', 'completed', 'unsuccessful']).optional(), conditions: z.string().max(5000).optional(), minutes: z.number().nonnegative().max(100000).nullable().optional(), result: z.string().max(40000).optional(), steps: z.record(z.string(), z.boolean()).optional(), expectedUpdatedAt: z.string().min(1) }), await body(request));
                    return ok(updateTrial(user.id, key, v));
                }
                if (method === 'DELETE' && key)
                    return ok(deleteTrial(user.id, key));
            }
            if (resource === 'export' && method === 'GET')
                return ok({ exportedAt: now(), saved: listSaved(user.id), trials: listTrials(user.id) });
            if (resource === 'data' && method === 'DELETE')
                return ok(deletePersonal(user.id));
        }
        if (area === 'admin') {
            const user = requireUser(request, method === 'GET' ? 'editor' : 'editor');
            if(resource==='source-health' && method==='GET')return ok(getSourceHealth(user));
            if(resource==='source-health' && method==='POST' && key==='refresh')return ok(enqueueDueSources(user,checked(z.object({limit:z.number().int().min(1).max(5).optional()}).strict(),await body(request))),202);
            if(resource==='source-revisions') {
                if(key && action==='draft' && method==='GET')return ok(getSourceRevisionDraft(user,key));
                if(key && action==='draft' && method==='POST') {
                    const input=checked(z.record(z.string(),z.unknown()),await body(request));
                    return ok(createSourceRevisionDraft(user,key,{...input,idempotencyKey:request.headers.get('idempotency-key')??input.idempotencyKey}),201);
                }
                if(method==='GET')return ok(getSourceRevisions(user,checked(z.object({sourceId:id.optional(),limit:z.coerce.number().int().min(1).max(100).optional(),offset:z.coerce.number().int().min(0).max(100000).optional()}).strict(),Object.fromEntries(url.searchParams))));
                if(method==='PATCH'&&key)return ok(reviewSourceRevision(user,key,checked(z.object({decision:z.enum(['acknowledge','dismiss']),reason:z.string().trim().min(5).max(2000),expectedVersion:z.number().int().positive()}).strict(),await body(request))));
            }
            if(resource==='maintenance') {
                if(method==='GET')return ok(listMaintenanceItems(user,checked(z.object({status:z.enum(['open','acknowledged','resolved','pending','all']).optional(),kind:z.enum(['stale_test','evidence_unavailable','configuration_change','source_failure']).optional(),environment:z.enum(['live','fixture']).optional(),limit:z.coerce.number().int().min(1).max(500).optional(),offset:z.coerce.number().int().nonnegative().optional()}),Object.fromEntries(url.searchParams))));
                if(method==='POST'&&key==='scan')return ok(scanMaintenance(user,checked(z.object({environment:z.enum(['live','fixture']).optional(),limit:z.number().int().min(1).max(5000).optional()}).strict(),await body(request))));
                if(method==='PATCH'&&key)return ok(transitionMaintenance(user,key,checked(z.object({status:z.enum(['open','acknowledged','resolved']),reason:z.string().trim().min(5).max(2000),expectedVersion:z.number().int().positive()}).strict(),await body(request))));
            }
            if(resource==='costs'||resource==='labor') {
                if(method==='GET'&&key==='summary'){
                    const runId=checked(id,url.searchParams.get('runId')??url.searchParams.get('run_id'));
                    return ok(resource==='costs'?costTotals(user,runId):laborTotals(user,runId));
                }
                if(method==='GET'){
                    const filters=checked(z.object({runId:id.optional(),environment:z.enum(['live','fixture']).optional(),limit:z.coerce.number().int().min(1).max(500).optional(),offset:z.coerce.number().int().nonnegative().optional()}),{...Object.fromEntries(url.searchParams),runId:url.searchParams.get('runId')??url.searchParams.get('run_id')??undefined});
                    return ok(resource==='costs'?listCosts(user,filters):listLabor(user,filters));
                }
                if(method==='POST'){
                    const raw=checked(z.record(z.string(),z.unknown()),await body(request)),input={...raw,idempotencyKey:request.headers.get('idempotency-key')??raw.idempotencyKey};
                    return ok(resource==='costs'?recordCost(user,input as unknown as CostInput):recordLabor(user,input as unknown as LaborInput),201);
                }
                if(resource==='costs'&&method==='PATCH'&&key)return ok(voidCost(user,key,checked(z.object({expectedVersion:z.number().int().positive(),reason:z.string().trim().min(5).max(3000)}).strict(),await body(request))));
            }
            if (resource === 'source-items' && key && action === 'review') {
                if (method === 'GET') return ok(getSourceReview(user,key));
                if (method === 'POST') {
                    const input=checked(z.record(z.string(),z.unknown()),await body(request));
                    return ok(reviewSourceItem(user,key,{...input,idempotencyKey:request.headers.get('idempotency-key')??input.idempotencyKey}));
                }
            }
            if (resource === 'catalog') {
                if (method === 'GET' && key === 'history') {
                    const kind=checked(z.enum(['model','model_version','plan','model_links']),url.searchParams.get('kind'));
                    return ok(getCatalogHistory(user,kind,checked(id,url.searchParams.get('entity_id'))));
                }
                if (method === 'GET') return ok(listCatalogAdmin(user));
                if (method === 'POST') {
                    const input=checked(z.object({action:z.enum(['model','model-version','plan','links']),payload:z.unknown()}).strict(),await body(request));
                    if(input.action==='model')return ok(saveModel(user,input.payload));
                    if(input.action==='model-version')return ok(saveModelVersion(user,input.payload));
                    if(input.action==='plan')return ok(savePlan(user,input.payload));
                    return ok(replaceProductModels(user,input.payload));
                }
            }
            if (resource === 'overview' && method === 'GET')
                return ok({ ...getOverview(), readOnly: previewMode() });
            if (resource === 'publication') {
                const admin = requireUser(request, 'admin');
                if (method === 'GET') return ok(getPublications());
                if (method === 'POST') {
                    const v=checked(z.object({suiteId:id,suiteVersion:z.number().int().positive(),materialsPublic:z.boolean(),reason:z.string().trim().min(5).max(5000),expectedVersion:z.number().int().positive()}),await body(request));
                    return ok(saveSuitePublication(admin,v));
                }
            }
            if (resource === 'jobs' && key) {
                const job = getJob(key);
                assert(job, 404, 'NOT_FOUND', '任务不存在。');
                if (method === 'GET')
                    return ok(job);
                if (method === 'POST' && action === 'cancel')
                    return ok(requestCancel(key, user));
            }
            if (resource === 'eval-runs' && method === 'POST') {
                const v = checked(z.object({ suiteId: id, suiteVersion:z.number().int().positive().optional(), candidateIds: strings.min(1).max(4), caseIds: strings.min(1), repetitions: z.number().int().min(1).max(3), environment: z.enum(['live', 'fixture']), mode: z.literal('manual'), idempotencyKey: short }), await body(request));
                const job = createEvaluationJob(user, v);
                return ok({ ...job, job_id: job.id, status_url: `/api/admin/jobs/${job.id}` }, 202);
            }
            if (resource === 'manual-result' && method === 'POST') {
                const v = checked(z.object({ runId: id, output: z.string().max(100000), gates: z.record(z.string(), z.enum(['pass', 'fail', 'unknown'])), scores: z.record(z.string(), z.object({ value: z.number().min(0).max(5).nullable(), evidence: z.string().max(5000) })), evidenceIds: strings, elapsedMs: z.number().nonnegative().max(30 * 24 * 3600000).nullable(), humanMinutes: z.number().nonnegative().max(100000).nullable(), cost: z.number().nonnegative().max(1000000).nullable(), failure: z.string().max(5000).nullable() }), await body(request));
                return ok(manualResult(user, v));
            }
            if (resource === 'review' && method === 'POST') {
                const v = checked(z.object({ runId: id, decision: z.enum(['confirmed', 'rejected']), reason: z.string().min(5).max(5000), outputRedacted:z.boolean().optional() }), await body(request));
                return ok(reviewRun(user, v.runId, v.decision, v.reason, v.outputRedacted));
            }
            if (resource === 'uploads' && method === 'POST') {
                assert(Number(request.headers.get('content-length') || 0) <= 5 * 1024 * 1024 + 20000, 413, 'UPLOAD_SIZE', '附件超过 5 MB。');
                const bytes = await boundedBody(request, 5 * 1024 * 1024 + 20000);
                const form = await new Response(bytes, { headers: { 'Content-Type': request.headers.get('content-type') || '' } }).formData(), file = form.get('file');
                assert(file instanceof File, 422, 'FILE_REQUIRED', '请选择证据文件。');
                const metadata = checked(z.object({ environment: z.enum(['live', 'fixture']), origin: z.enum(['first_party_test', 'third_party_report', 'vendor_claim', 'demo_fixture']), license: z.string().min(5).max(1000), redacted: z.boolean() }), { environment: form.get('environment'), origin: form.get('origin'), license: form.get('license'), redacted: form.get('redacted') === 'true' });
                assert(file.size <= 5 * 1024 * 1024, 413, 'UPLOAD_SIZE', '附件超过 5 MB。');
                return ok(createAsset(user, new Uint8Array(await file.arrayBuffer()), { ...metadata, filename: file.name, mime: file.type || 'text/plain' }), 201);
            }
            if (resource === 'ingestion-jobs' && method === 'POST') {
                const v = checked(z.object({ sourceId: id, url: z.string().url().max(4000), environment: z.enum(['live', 'fixture']), idempotencyKey: short }), await body(request));
                const source = readCatalog().sources.find(s => s.id === v.sourceId);
                assert(source?.active, 422, 'SOURCE_DISABLED', '来源未登记或已停用。');
                checkedUrl(v.url, source.allowHosts);
                const job = enqueue('ingestion', v.environment, { sourceId: v.sourceId, url: v.url }, v.idempotencyKey, user);
                return ok({ ...job, job_id: job.id, status_url: `/api/admin/jobs/${job.id}` }, 202);
            }
            if (resource === 'sources' && method === 'POST') {
                const raw = checked(z.object({ source: catalogSchema.shape.sources.element, expectedUpdatedAt:z.string().datetime().optional() }), await body(request));
                return ok(saveSource(raw.source as Source, user, raw.expectedUpdatedAt));
            }
            if (resource === 'content' && method === 'POST') {
                const v = checked(z.object({ id, sourceItemId:id.optional(), sourceRevisionId:id.optional(), slug: id, title: z.string().min(1).max(80), summary: short, sourceId: id, sourceUrl: z.string().url().max(4000), taskIds: strings.min(1), productIds: strings, changes: short, steps: z.array(short).min(1).max(12), limitations: z.array(short).min(1).max(12), publishedAt: z.string().default(now()), updatedAt: z.string().default(now()), verification: z.enum(['unverified', 'vendor_claim', 'tested', 'stale']).default('unverified'), expectedVersion: z.number().int().positive().optional(), status: z.enum(['draft', 'needs_review', 'published', 'rejected', 'archived']) }), await body(request));
                return ok(saveContent(v, user));
            }
            if (resource === 'protocol' && method === 'POST') {
                const v = checked(z.object({ suite: catalogSchema.shape.suites.element, expectedVersion: z.number().int().positive() }), await body(request));
                const catalog = readCatalog();
                try {
                    validateCatalog({ ...catalog, suites: catalog.suites.map(s => s.id === v.suite.id ? v.suite : s) });
                }
                catch {
                    throw new AppError(422, 'INVALID_PROTOCOL', '协议字段、引用或权重不合法。');
                }
                return ok(saveProtocol(v.suite as EvaluationSuite, v.expectedVersion, user));
            }
            if (resource === 'entities' && method === 'POST') {
                const v = checked(z.object({ kind: z.enum(['product', 'method', 'skill', 'task', 'scenario']), entity: z.unknown(), expectedVersion: z.number().int().nonnegative().optional(), status: z.enum(['draft', 'published']) }), await body(request));
                return ok(saveEntity(user, v));
            }
            if (resource === 'evidence' && key && method === 'DELETE') {
                requireUser(request, 'admin');
                db().prepare('UPDATE evidence_assets SET deleted_at=?,public=0 WHERE id=?').run(now(), key);
                audit(user.id, 'evidence.withdraw', 'asset', key);
                return ok({ withdrawn: true });
            }
        }
        if (method === 'GET') {
            const catalog = publicCatalog(readCatalog());
            if (area === 'evaluations') {
                if (resource) {
                    const environment = url.searchParams.get('environment') === 'fixture' ? 'fixture' : 'live';
                    if (key === 'compare') {
                        const ids = (url.searchParams.get('target_ids') || url.searchParams.get('products') || '').split(',').filter(Boolean);
                        return ok(compareReport(resource, ids, environment));
                    }
                    const report = getEvaluationReport(resource, environment);
                    if (key === 'evidence')
                        return ok({ suiteId: report.suite.id, environment, evidenceIds: [...new Set(report.runs.flatMap(r => r.evidenceIds))] });
                    return ok(report);
                }
                const query = readDiscoveryQuery({ ...Object.fromEntries(url.searchParams), task: url.searchParams.get('task') ?? url.searchParams.get('task_id') ?? '', scenario: url.searchParams.get('scenario') ?? url.searchParams.get('scenario_id') ?? '' }, 'evaluation');
                const selection = filterEvaluations(catalog, query);
                assert(selection.issue !== 'too_long' && selection.issue !== 'too_many_terms',400,'QUERY_TOO_COMPLEX','请缩短为 200 字以内的任务描述，最多 24 个关键词。');
                const page = paginate(selection.items, url);
                return ok({ ...page, items: page.items.map(suite => getEvaluationReport(suite.id)) });
            }
            const maps: Record<string, keyof Catalog> = { scenarios: 'scenarios', tasks: 'tasks', methods: 'methods', tools: 'products', products: 'products', discover: 'updates', sources: 'sources', skills: 'skills' };
            if (Object.hasOwn(maps, area)) {
                const keyName = maps[area];
                let rows = catalog[keyName] as unknown as Array<Record<string, unknown>>;
                if (resource) {
                    if (area === 'methods') {
                        const version = url.searchParams.has('version') ? Number(url.searchParams.get('version')) : undefined;
                        assert(version === undefined || (Number.isInteger(version) && version > 0), 400, 'INVALID_VERSION', '版本号无效。');
                        const found = getMethodSnapshot(resource, version);
                        assert(found, 404, 'NOT_FOUND', '方法或指定版本不存在。');
                        return ok(found);
                    }
                    const found = rows.find(r => r.id === resource || r.slug === resource);
                    assert(found, 404, 'NOT_FOUND', '内容不存在。');
                    return ok(found);
                }
                const q = url.searchParams.get('q')?.trim().toLowerCase() || '', rawTask = (url.searchParams.get('task') || url.searchParams.get('task_id'))?.trim() || null, scenario = (url.searchParams.get('scenario') || url.searchParams.get('scenario_id'))?.trim() || null, budget = url.searchParams.get('budget')?.trim() || null, language = url.searchParams.get('language')?.trim() || null, difficulty = url.searchParams.get('difficulty')?.trim() || null;
                const task = catalog.tasks.find(item => item.id === rawTask || item.slug === rawTask)?.id ?? rawTask;
                const discoveryKind = area === 'tools' || area === 'products' ? 'product' : area === 'discover' ? 'update' : null;
                if (discoveryKind) {
                    const query = readDiscoveryQuery({ ...Object.fromEntries(url.searchParams), task: task ?? '' }, discoveryKind);
                    const selected = discoveryKind === 'product' ? filterProducts(catalog, query) : filterUpdates(catalog, query);
                    assert(selected.issue !== 'too_long' && selected.issue !== 'too_many_terms',400,'QUERY_TOO_COMPLEX','请缩短为 200 字以内的任务描述，最多 24 个关键词。');
                    rows = selected.items as unknown as Array<Record<string, unknown>>;
                }
                const privacy = url.searchParams.get('privacy'), verification = url.searchParams.get('verification'), input = url.searchParams.get('input')?.toLowerCase(), output = url.searchParams.get('output')?.toLowerCase(), role = url.searchParams.get('role')?.toLowerCase();
                const rawMax = url.searchParams.get('max_minutes') || url.searchParams.get('maxMinutes'), maxMinutes = rawMax ? Number(rawMax) : null;
                assert(maxMinutes === null || (Number.isFinite(maxMinutes) && maxMinutes > 0 && maxMinutes <= 10000), 400, 'INVALID_TIME_FILTER', '耗时上限无效。');
                if (privacy) assert(['local','public-only','unknown'].includes(privacy), 400, 'INVALID_PRIVACY_FILTER', '隐私条件无效。');
                if (verification) assert(['unverified','vendor_claim','tested','stale'].includes(verification), 400, 'INVALID_VERIFICATION_FILTER', '验证状态无效。');
                rows = rows.filter(r => (!privacy || r.privacy === privacy) && (!verification || r.verification === verification) && (!input || String(r.input || '').toLowerCase().includes(input)) && (!output || String(r.output || '').toLowerCase().includes(output)) && (!role || String(r.fit || r.audience || '').toLowerCase().includes(role)) && (maxMinutes === null || catalog.tasks.some(t => (t.id === r.taskId || t.id === r.id) && t.minutes <= maxMinutes)));
                rows = rows.filter(r => (!q || area === 'methods' || discoveryKind || [r.name,r.title,r.summary,r.input,r.output,r.category].filter(value=>typeof value==='string').join(' ').toLowerCase().includes(q)) && (!task || r.taskId === task || (Array.isArray(r.taskIds) && r.taskIds.includes(task))) && (!scenario || r.scenarioId === scenario || catalog.tasks.some(t => t.scenarioId === scenario && t.id === r.taskId)) && (!budget || r.budget === budget) && (!language || r.language === language || (Array.isArray(r.languages) && r.languages.includes(language))) && (!difficulty || r.difficulty === difficulty || catalog.tasks.some(t => t.id === r.taskId && t.difficulty === difficulty)));
                if (area === 'methods' && q) {
                    const parsed = parseSearchQuery(q);
                    assert(parsed.issue !== 'too_long' && parsed.issue !== 'too_many_terms',400,'QUERY_TOO_COMPLEX','请缩短为 200 字以内的任务描述，最多 24 个关键词。');
                    const eligible = new Map(rows.map(row => [row.id, row]));
                    rows = rankMethods(catalog,q,rows as unknown as Method[]).map(hit => eligible.get(hit.id)!);
                }
                return ok(paginate(rows, url));
            }
            if (area === 'search') {
                const q = (url.searchParams.get('q') || '').trim();
                const kind=url.searchParams.get('kind') || undefined;
                assert(q.length >= 1 && q.length <= 200, 400, 'QUERY_REQUIRED', '请输入 1–200 字的任务或工具名称。');
                assert(!kind || SEARCH_KINDS.includes(kind as SearchKind),400,'INVALID_SEARCH_KIND','搜索内容类型无效。');
                const limit=Number(url.searchParams.get('page_size') || 24),offset=Number(url.searchParams.get('cursor') || 0);
                assert(Number.isInteger(limit)&&limit>=1&&limit<=100&&Number.isSafeInteger(offset)&&offset>=0,400,'PAGINATION','分页参数无效。');
                const result=searchCatalog(catalog,q,{kind:kind as SearchKind|undefined,limit,offset});
                assert(result.issue !== 'too_many_terms',400,'QUERY_TOO_COMPLEX','关键词过多，请聚焦一个任务。');
                const selected=new Set(result.hits.map(hit=>`${hit.kind}:${hit.id}`));
                return ok({q,...result,methods:catalog.methods.filter(m=>selected.has(`method:${m.id}`)),products:catalog.products.filter(p=>selected.has(`product:${p.id}`)),tasks:catalog.tasks.filter(t=>selected.has(`task:${t.id}`))});
            }
        }
        throw new AppError(404, 'NOT_FOUND', '接口不存在。');
    }
    catch (error) {
        return errorResponse(error);
    }
}
