import test,{before,after} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {CATALOG} from '../content/catalog.ts';
import type {User} from '../src/lib/domain.ts';
import {createUser} from '../src/server/auth.ts';
import {db,closeDatabase} from '../src/server/db.ts';
import {initializeCatalog,readCatalog,saveContent,hash} from '../src/server/repository.ts';
import {getSourceReview,reviewSourceItem} from '../src/server/editorial.ts';

const root=mkdtempSync(join(tmpdir(),'every-inch-editorial-'));
process.env.EVERY_INCH_DB_PATH=join(root,'db.sqlite');delete process.env.VERCEL;delete process.env.EVERY_INCH_READONLY_DEMO;
let editor:User,user:User;
const source=CATALOG.sources[0];
function candidate(id:string,environment='live'){const time=new Date().toISOString(),url=new URL(source.url);url.searchParams.set('original-case',id);const body={environment,originalText:`原创软件测试来源：${id}，不属于产品事实或真实新闻。`,ai:null,aiChecks:{screened:false,translated:false,titled:false}};db().prepare('INSERT INTO source_items VALUES(?,?,?,?,?,?,?,?)').run(id,source.id,environment==='fixture'?`fixture://test/${id}`:url.href,hash(body),'needs_review',JSON.stringify(body),time,time);return getSourceReview(editor,id).item;}
function draft(id:string,item:ReturnType<typeof candidate>){return {id,slug:id,title:'软件流程检查的中文草稿标题',summary:'原创软件测试说明，不属于真实产品新闻或实测结论。',sourceId:source.id,sourceUrl:item.canonical_url,sourceItemId:item.id,publishedAt:new Date().toISOString(),updatedAt:new Date().toISOString(),taskIds:[CATALOG.tasks[0].id],productIds:[],changes:'仅检查软件审核流程。',steps:['核对输入与原始出处。'],limitations:['不支持任何产品质量结论。'],verification:'unverified' as const,status:'draft'};}
before(()=>{initializeCatalog();editor=createUser('editor@editorial.local','Software-test-only-123','Editor','editor');user=createUser('user@editorial.local','Software-test-only-123','User');});
after(()=>closeDatabase());

test('source draft stays private until explicit acceptance and versioned content publication',()=>{
 const item=candidate('editorial-primary'),original=JSON.stringify(item.body),input=draft('editorial-content',item);
 const first=saveContent(input,editor),pending=saveContent({...first,status:'needs_review',expectedVersion:first.version},editor);
 assert.throws(()=>saveContent({...pending,status:'published',expectedVersion:pending.version},editor),/先采纳/);
 const request={decision:'accept' as const,reason:'核对原创测试来源并接受为草稿，未作产品实测。',expectedUpdatedAt:item.updated_at,contentId:first.id,idempotencyKey:'accept-primary-once'};
 const accepted=reviewSourceItem(editor,item.id,request);assert.equal(accepted.item.status,'approved');assert.equal(accepted.linkedContent?.id,first.id);
 assert.deepEqual(reviewSourceItem(editor,item.id,request),accepted);assert.equal(getSourceReview(editor,item.id).history.length,1);
 assert.equal(JSON.stringify(getSourceReview(editor,item.id).item.body),original);
 const published=saveContent({...pending,status:'published',expectedVersion:pending.version},editor);assert.equal(published.status,'published');
 assert.throws(()=>reviewSourceItem(editor,item.id,{decision:'return',reason:'不能在未撤回公开内容时静默退回来源。',expectedUpdatedAt:accepted.item.updated_at,idempotencyKey:'return-published-once'}),/先撤回/);
 assert.throws(()=>db().prepare("UPDATE source_item_reviews SET reason='changed' WHERE source_item_id=?").run(item.id),/immutable/);
});
test('manual merge preserves both originals, is idempotent and exposes no private reviewer reason',()=>{
 const primary=getSourceReview(editor,'editorial-primary').item,incoming=candidate('editorial-secondary'),reason='仅供内部审核的原创合并依据：PRIVATE-REVIEW-DETAIL';
 const request={decision:'merge' as const,reason,expectedUpdatedAt:incoming.updated_at,mergeIntoId:primary.id,targetExpectedUpdatedAt:primary.updated_at,idempotencyKey:'merge-secondary-once'};
 const merged=reviewSourceItem(editor,incoming.id,request);assert.equal(merged.item.status,'deduplicated');assert.equal(merged.relatedItems[0].id,primary.id);
 assert.deepEqual(reviewSourceItem(editor,incoming.id,request),merged);assert.equal(merged.item.body.originalText,incoming.body.originalText);
 const publicArticle=readCatalog().updates.find(u=>u.id==='editorial-content')!;assert.equal(publicArticle.relatedSources?.[0].sourceUrl,incoming.canonical_url);assert.ok(!JSON.stringify(publicArticle).includes('PRIVATE-REVIEW-DETAIL'));
 assert.throws(()=>reviewSourceItem(editor,primary.id,{decision:'merge',reason:'测试禁止自我或循环合并关系。',expectedUpdatedAt:getSourceReview(editor,primary.id).item.updated_at,mergeIntoId:primary.id,targetExpectedUpdatedAt:primary.updated_at,idempotencyKey:'invalid-self-merge'}),/另一条|先撤回/);
});
test('fixture and live provenance cannot merge or become an ordinary content draft',()=>{
 const fixture=candidate('editorial-demo','fixture'),live=candidate('editorial-live');
 assert.throws(()=>saveContent(draft('fixture-must-not-save',fixture),editor),/演示/);assert.equal(db().prepare('SELECT id FROM content_items WHERE id=?').get('fixture-must-not-save'),undefined);
 assert.throws(()=>reviewSourceItem(editor,fixture.id,{decision:'merge',reason:'测试演示与真实候选必须隔离。',expectedUpdatedAt:fixture.updated_at,mergeIntoId:live.id,targetExpectedUpdatedAt:live.updated_at,idempotencyKey:'no-mixed-environment'}),/不能互相合并/);
 assert.equal(getSourceReview(editor,fixture.id).item.updated_at,fixture.updated_at);
});
test('stale review and forged editor role never overwrite current source state',()=>{
 const item=candidate('editorial-cas'),first={decision:'reject' as const,reason:'软件流程检查：确认该候选不适合公开。',expectedUpdatedAt:item.updated_at,idempotencyKey:'reject-cas-once'};
 reviewSourceItem(editor,item.id,first);
 assert.throws(()=>reviewSourceItem(editor,item.id,{...first,decision:'return',idempotencyKey:'stale-return-once'}),/已更新/);
 assert.throws(()=>getSourceReview({...user,role:'admin'},item.id),/编辑权限/);
 assert.equal(getSourceReview(editor,item.id).item.status,'rejected');
 assert.throws(()=>reviewSourceItem(editor,item.id,{...first,reason:'同一请求编号不可更换审核含义。'}),/请求编号/);
});
test('source binding is immutable and duplicate draft creation rolls back fully',()=>{
 const item=candidate('editorial-single-binding'),first=saveContent(draft('editorial-bound-once',item),editor),other=candidate('editorial-other-source');
 assert.throws(()=>saveContent({...draft('editorial-bound-once',other),expectedVersion:first.version},editor),/不能静默改绑/);
 assert.throws(()=>saveContent(draft('editorial-orphan-must-rollback',item),editor),/绑定另一份/);
 assert.equal(db().prepare('SELECT id FROM content_items WHERE id=?').get('editorial-orphan-must-rollback'),undefined);
 assert.equal(db().prepare('SELECT content_id FROM content_versions WHERE content_id=?').get('editorial-orphan-must-rollback'),undefined);
});
test('editing a published article does not bypass withdrawal of its last valid publication',()=>{
 const current=db().prepare('SELECT body,version FROM content_items WHERE id=?').get('editorial-content')!,body=JSON.parse(String(current.body));
 saveContent({...body,title:'未公开编辑仍保留旧有效标题',status:'draft',expectedVersion:Number(current.version)},editor);
 const item=getSourceReview(editor,'editorial-primary').item;
 assert.throws(()=>reviewSourceItem(editor,item.id,{decision:'reject',reason:'草稿不能绕过对最后有效公开版本的撤回。',expectedUpdatedAt:item.updated_at,idempotencyKey:'reject-last-good-publication'}),/先撤回/);
 assert.equal(readCatalog().updates.find(u=>u.id==='editorial-content')?.title,'软件流程检查的中文草稿标题');
 const currentDraft=db().prepare('SELECT body,version FROM content_items WHERE id=?').get('editorial-content')!;
 saveContent({...JSON.parse(String(currentDraft.body)),status:'archived',expectedVersion:Number(currentDraft.version)},editor);
 assert.equal(readCatalog().updates.find(u=>u.id==='editorial-content'),undefined);
 assert.equal(reviewSourceItem(editor,item.id,{decision:'reject',reason:'已显式撤回最后公开版本，现在再退回来源。',expectedUpdatedAt:item.updated_at,idempotencyKey:'reject-after-explicit-withdrawal'}).item.status,'rejected');
});
