import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { handleApi } from '../src/server/api.ts';
import { closeDatabase, db } from '../src/server/db.ts';
import { createUser } from '../src/server/auth.ts';
import { initializeCatalog, readCatalog } from '../src/server/repository.ts';
import { searchCatalog } from '../src/lib/search.ts';
import { createAsset } from '../src/server/assets.ts';

process.env.EVERY_INCH_DB_PATH=join(mkdtempSync(join(tmpdir(),'every-inch-optimization-')),'db.sqlite');
process.env.EVERY_INCH_ASSET_DIR=process.env.EVERY_INCH_DB_PATH+'-assets';
delete process.env.VERCEL;delete process.env.EVERY_INCH_READONLY_DEMO;
let adminCookie='',userCookie='';
function request(path:string,method='GET',payload?:unknown,cookie='',etag=''){
 return handleApi(new Request('http://localhost/api/'+path,{method,headers:{'Content-Type':'application/json','X-Every-Inch-CSRF':'1',...(cookie?{Cookie:cookie}:{}),...(etag?{'If-None-Match':etag}:{})},...(payload===undefined?{}:{body:JSON.stringify(payload)})}));
}
before(async()=>{initializeCatalog();for(const [name,role]of [['admin','admin'],['reader','user']]as const){createUser(`${name}@optimization.local`,'Local-fixture-pass-9812',name,role);const login=await request('auth/login','POST',{email:`${name}@optimization.local`,password:'Local-fixture-pass-9812'});const cookie=login.headers.get('set-cookie')!.split(';')[0];if(role==='admin')adminCookie=cookie;else userCookie=cookie;}});
after(()=>closeDatabase());
test('public API and page service use identical multiword ranking; hard privacy filter is not weakened',async()=>{
 const query='会议 负责人',expected=searchCatalog(readCatalog(),query);
 const response=await request('search?q='+encodeURIComponent(query));assert.equal(response.status,200);const {data}=await response.json();
 assert.deepEqual(data.hits.map((hit:{id:string})=>hit.id),expected.hits.map(hit=>hit.id));
 assert.ok(data.hits.length>0);assert.ok(data.hits.every((hit:{matches:unknown[]})=>hit.matches.length===2));
 const filtered=await (await request('methods?q='+encodeURIComponent(query)+'&privacy=local')).json();
 assert.ok(filtered.data.items.every((method:{privacy:string})=>method.privacy==='local'));
 for(const path of ['search?q=x&kind=secret','search?q=x&page_size=999','search?q='+encodeURIComponent('词'.repeat(201))])assert.equal((await request(path)).status,400);
});
test('public API validators change immediately after writes and never apply to personal/session data',async()=>{
 const first=await request('methods');const tag=first.headers.get('etag')!;assert.ok(tag);
 const same=await request('methods','GET',undefined,'',tag);assert.equal(same.status,304);assert.equal(await same.text(),'');
 const row=db().prepare("SELECT id,body FROM methods WHERE status='published' LIMIT 1").get()!;const method=JSON.parse(String(row.body));method.title='软件测试用的修订标题';
 db().prepare('UPDATE methods SET body=? WHERE id=?').run(JSON.stringify(method),String(row.id));
 const changed=await request('methods','GET',undefined,'',tag);assert.equal(changed.status,200);assert.notEqual(changed.headers.get('etag'),tag);
 for(const path of ['auth/session','me/trials','admin/source-health']){const res=await request(path,'GET',undefined,adminCookie);assert.equal(res.headers.get('cache-control'),'no-store');assert.equal(res.headers.get('etag'),null);}
});
test('freshness starts unknown; private source material remains role scoped and queueing does not fetch',async()=>{
 const fresh=await (await request('freshness')).json();assert.equal(fresh.data.health,'unverified');assert.equal(fresh.data.lastSuccessfulCheckAt,null);assert.equal(fresh.data.checkedSourceCount,0);
 assert.ok(!JSON.stringify(fresh).includes('originalText'));
 for(const path of ['admin/source-health','admin/source-revisions']){assert.equal((await request(path)).status,401);assert.equal((await request(path,'GET',undefined,userCookie)).status,403);assert.equal((await request(path,'GET',undefined,adminCookie)).status,200);}
 const queued=await request('admin/source-health/refresh','POST',{limit:2},adminCookie);assert.equal(queued.status,202);const body=await queued.json();assert.ok(body.data.enqueued<=2);
 assert.equal(Number(db().prepare('SELECT COUNT(*) n FROM source_fetch_cache').get()!.n),0);
 assert.equal((await request('admin/source-health/refresh','POST',{limit:6},adminCookie)).status,422);
 const second=await (await request('admin/source-health/refresh','POST',{limit:2},adminCookie)).json();assert.ok(second.data.enqueued<=2);
 assert.equal((await (await request('freshness')).json()).data.lastSuccessfulCheckAt,null);
});
test('even public evidence requires a fresh permission check and is not cached after withdrawal',async()=>{
 const owner=createUser('evidence@optimization.local','Local-fixture-pass-9812','Evidence owner');
 const asset=createAsset(owner,new TextEncoder().encode('Original software test evidence only'),{filename:'fixture.txt',mime:'text/plain',environment:'fixture',origin:'demo_fixture',license:'Original synthetic fixture',redacted:true});
 db().prepare('UPDATE evidence_assets SET public=1 WHERE id=?').run(asset.id);
 const publicFile=await request('evidence/'+asset.id);assert.equal(publicFile.status,200);assert.equal(publicFile.headers.get('cache-control'),'private,no-store');
 db().prepare('UPDATE evidence_assets SET public=0 WHERE id=?').run(asset.id);
 assert.equal((await request('evidence/'+asset.id)).status,404);
});
