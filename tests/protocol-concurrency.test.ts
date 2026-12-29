import test, {before,after} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawn} from 'node:child_process';
import {CATALOG} from '../content/catalog.ts';
import type {EvaluationSuite,User} from '../src/lib/domain.ts';
import {closeDatabase,db} from '../src/server/db.ts';
import {createUser} from '../src/server/auth.ts';
import {getSuite,hash,initializeCatalog} from '../src/server/repository.ts';
const directory=mkdtempSync(join(tmpdir(),'every-inch-protocol-lock-'));
process.env.EVERY_INCH_DB_PATH=join(directory,'state.sqlite');
process.env.EVERY_INCH_ASSET_DIR=join(directory,'evidence');
delete process.env.VERCEL;delete process.env.EVERY_INCH_READONLY_DEMO;
let admin:User;
before(()=>{initializeCatalog();admin=createUser('protocol-admin@unit.local','Strong-test-password-123','Admin','admin');});
after(()=>closeDatabase());
interface Outcome {ok:boolean;code?:string;status?:number;hash?:string}
function waitingWriter(suite:EvaluationSuite,expectedVersion:number) {
    const script=`import {db} from './src/server/db.ts';
import {saveProtocol,hash,initializeCatalog} from './src/server/repository.ts';
initializeCatalog();db();
const suite=${JSON.stringify(suite)};
const dimensions=suite.dimensions;let delayed=false;
// Widen the validation window so the former read-before-BEGIN race is exercised reliably.
Object.defineProperty(suite,'dimensions',{enumerable:true,get(){if(!delayed){delayed=true;Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,200);}return dimensions;}});
process.once('message',()=>{try {const saved=saveProtocol(suite,${expectedVersion},${JSON.stringify(admin)});console.log(JSON.stringify({ok:true,hash:hash(saved)}));}catch(error){console.log(JSON.stringify({ok:false,code:error.code,status:error.status}));}process.disconnect();});
process.send({ready:true});`;
    const child=spawn(process.execPath,['--experimental-strip-types','--input-type=module','-e',script],{cwd:process.cwd(),env:process.env,stdio:['ignore','pipe','pipe','ipc']});
    const ready=new Promise<void>((resolve,reject)=>{child.once('message',()=>resolve());child.once('error',reject);child.once('exit',code=>{if(code!==0)reject(new Error('Protocol writer exited before ready'));});});
    const result=new Promise<Outcome>((resolve,reject)=>{let output='',errors='';child.stdout!.on('data',data=>output+=String(data));child.stderr!.on('data',data=>errors+=String(data));child.once('error',reject);child.once('close',code=>{if(code!==0)reject(new Error(errors));else{try{resolve(JSON.parse(output.trim()) as Outcome);}catch(error){reject(error);}}});});
    return {ready,result,start:()=>child.send({start:true})};
}
test('two independent writers with the same protocol token commit exactly one immutable version',async()=>{
    const original=getSuite(CATALOG.suites[0].id)!;
    const variants=['First concurrent protocol','Second concurrent protocol'].map(title=>({...structuredClone(original),title,version:original.version+1}));
    const beforeAudit=Number(db().prepare("SELECT count(*) n FROM audit_logs WHERE action='protocol.version' AND entity_id=?").get(original.id)!.n);
    const writers=variants.map(suite=>waitingWriter(suite,original.version));
    await Promise.all(writers.map(w=>w.ready));writers.forEach(w=>w.start());
    const outcomes=await Promise.all(writers.map(w=>w.result));
    assert.equal(outcomes.filter(r=>r.ok).length,1);
    assert.equal(outcomes.filter(r=>r.code==='VERSION_CONFLICT'&&r.status===409).length,1);
    const winner=outcomes.findIndex(r=>r.ok),current=db().prepare('SELECT version,body,hash FROM eval_suites WHERE id=?').get(original.id)!;
    const frozen=db().prepare('SELECT body,hash FROM eval_suite_versions WHERE suite_id=? AND version=?').get(original.id,original.version+1)!;
    assert.equal(current.version,original.version+1);assert.equal(current.hash,hash(variants[winner]));assert.equal(current.hash,outcomes[winner].hash);
    assert.equal(current.hash,frozen.hash);assert.equal(current.body,frozen.body);assert.deepEqual(JSON.parse(String(current.body)),variants[winner]);
    assert.equal(Number(db().prepare('SELECT count(*) n FROM eval_suite_versions WHERE suite_id=?').get(original.id)!.n),2);
    assert.equal(Number(db().prepare("SELECT count(*) n FROM audit_logs WHERE action='protocol.version' AND entity_id=?").get(original.id)!.n),beforeAudit+1);
    const packets=db().prepare('SELECT id,input_hash FROM eval_cases WHERE suite_id=? AND version=?').all(original.id,original.version+1);
    assert.equal(packets.length,original.cases.length);
    for(const packet of packets)assert.equal(packet.input_hash,hash(variants[winner].cases.find(c=>c.id===packet.id)!.input));
    const old=db().prepare('SELECT body,hash FROM eval_suite_versions WHERE suite_id=? AND version=?').get(original.id,original.version)!;
    assert.equal(old.hash,hash(original));assert.equal(old.body,JSON.stringify(original));
});
