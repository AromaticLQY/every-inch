import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn } from 'node:child_process';
import { CATALOG } from '../content/catalog.ts';
import type { Source, User } from '../src/lib/domain.ts';
import { closeDatabase, db } from '../src/server/db.ts';
import { createUser } from '../src/server/auth.ts';
import { getOverview } from '../src/server/execution.ts';
import { handleApi } from '../src/server/api.ts';
import { initializeCatalog, readCatalog, saveSource } from '../src/server/repository.ts';
const directory=mkdtempSync(join(tmpdir(),'every-inch-source-lock-'));
process.env.EVERY_INCH_DB_PATH=join(directory,'state.sqlite');
process.env.EVERY_INCH_ASSET_DIR=join(directory,'evidence');
delete process.env.VERCEL;
delete process.env.EVERY_INCH_READONLY_DEMO;
let admin:User,cookie='';
const source=CATALOG.sources[0];
function current(){return db().prepare('SELECT body,updated_at FROM sources WHERE id=?').get(source.id)!;}
async function api(path:string,method='GET',body?:unknown){return handleApi(new Request('http://localhost:3000/api/'+path,{method,headers:{'Content-Type':'application/json','X-Every-Inch-CSRF':'1',...(cookie?{cookie}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})}));}
before(async()=>{initializeCatalog();admin=createUser('source-editor@unit.local','Long-test-password-123','Editor','admin');const response=await api('auth/login','POST',{email:admin.email,password:'Long-test-password-123'});assert.equal(response.status,200);cookie=response.headers.get('set-cookie')!.split(';')[0];});
after(()=>closeDatabase());
test('new source requests remain compatible; existing records require a read token without changing original state',async()=>{
    const added={...source,id:'source-lock-new',url:'https://source-lock.invalid/docs',allowHosts:['source-lock.invalid']};
    const created=await api('admin/sources','POST',{source:added});
    assert.equal(created.status,200);
    const data=(await created.json()).data;
    assert.equal(data.id,added.id);
    assert.ok(typeof data.updatedAt==='string');
    const before=current(),auditCount=Number(db().prepare('SELECT count(*) n FROM audit_logs').get()!.n);
    const conflict=await api('admin/sources','POST',{source:{...source,name:'Missing token edit'}});
    assert.equal(conflict.status,409);
    assert.equal((await conflict.json()).error.code,'SOURCE_VERSION_REQUIRED');
    assert.deepEqual(current(),before);
    assert.equal(Number(db().prepare('SELECT count(*) n FROM audit_logs').get()!.n),auditCount);
});
test('admin metadata and save response carry the same revision; stale tokens never overwrite or add audit history',async()=>{
    const overviewResponse=await api('admin/overview');
    assert.equal(overviewResponse.status,200);
    const overview=(await overviewResponse.json()).data;
    const token=overview.sourceMetadata[source.id].updatedAt;
    assert.equal(token,current().updated_at);
    const first=await api('admin/sources','POST',{source:{...source,name:'Confirmed editor version'},expectedUpdatedAt:token});
    assert.equal(first.status,200);
    const saved=(await first.json()).data;
    assert.notEqual(saved.updatedAt,token);
    const before=current(),auditCount=Number(db().prepare('SELECT count(*) n FROM audit_logs').get()!.n);
    const stale=await api('admin/sources','POST',{source:{...source,name:'Stale editor version'},expectedUpdatedAt:token});
    assert.equal(stale.status,409);
    assert.equal((await stale.json()).error.code,'VERSION_CONFLICT');
    assert.deepEqual(current(),before);
    assert.equal(Number(db().prepare('SELECT count(*) n FROM audit_logs').get()!.n),auditCount);
    assert.equal(readCatalog().sources.find(s=>s.id===source.id)!.name,'Confirmed editor version');
});
function concurrentEdit(name:string,token:string):Promise<{ok:boolean;code?:string;updatedAt?:string}>{
    const script=`import { saveSource } from './src/server/repository.ts';\ntry {const result=saveSource(${JSON.stringify({...source,name})},${JSON.stringify({id:'replaced',email:'source-editor@unit.local',name:'Editor',role:'admin'})},${JSON.stringify(token)});console.log(JSON.stringify({ok:true,updatedAt:result.updatedAt}));} catch(error) {console.log(JSON.stringify({ok:false,code:error.code}));}`.replace('"replaced"',JSON.stringify(admin.id));
    return new Promise((resolve,reject)=>{const child=spawn(process.execPath,['--experimental-strip-types','--input-type=module','-e',script],{cwd:process.cwd(),env:process.env});let output='',error='';child.stdout.on('data',data=>output+=String(data));child.stderr.on('data',data=>error+=String(data));child.on('error',reject);child.on('close',code=>{if(code!==0)reject(new Error(error));else{try{resolve(JSON.parse(output.trim()));}catch(e){reject(e);}}});});
}
test('two processes editing one SQLite source revision produce exactly one winner',async()=>{
    const token=String(current().updated_at);
    const beforeAudit=Number(db().prepare("SELECT count(*) n FROM audit_logs WHERE action='source.edit' AND entity_id=?").get(source.id)!.n);
    const results=await Promise.all([concurrentEdit('Concurrent A',token),concurrentEdit('Concurrent B',token)]);
    assert.equal(results.filter(r=>r.ok).length,1);
    assert.equal(results.filter(r=>r.code==='VERSION_CONFLICT').length,1);
    const winner=results.findIndex(r=>r.ok);
    const row=current();
    assert.equal(JSON.parse(String(row.body)).name,winner===0?'Concurrent A':'Concurrent B');
    assert.equal(row.updated_at,results[winner].updatedAt);
    assert.equal(Number(db().prepare("SELECT count(*) n FROM audit_logs WHERE action='source.edit' AND entity_id=?").get(source.id)!.n),beforeAudit+1);
});
test('tokens advance strictly even when two same-process saves share one clock tick',()=>{
    const initial=String(current().updated_at);
    const a=saveSource({...source,name:'Monotonic A'} as Source,admin,initial);
    const b=saveSource({...source,name:'Monotonic B'} as Source,admin,a.updatedAt);
    assert.ok(b.updatedAt>a.updatedAt);
    assert.equal(getOverview().sourceMetadata[source.id].updatedAt,b.updatedAt);
});
