import test, {before,after} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {CATALOG} from '../content/catalog.ts';
import type {EvaluationSuite,User} from '../src/lib/domain.ts';
import {closeDatabase,db} from '../src/server/db.ts';
import {createUser} from '../src/server/auth.ts';
import {handleApi} from '../src/server/api.ts';
import {getSuite,hash,initializeCatalog,readCatalog,saveProtocol} from '../src/server/repository.ts';
import {getCatalog,getSuite as getPublicSuite,getSuites} from '../src/lib/content.ts';
import {getEvaluationReport} from '../src/server/evaluation.ts';
import {createEvaluationJob,getOverview,initializeRuns,listRuns,manualResult} from '../src/server/execution.ts';
import {createAsset} from '../src/server/assets.ts';
import {getPublications,PRIVATE_MATERIAL,PRIVATE_OUTPUT,publicSuite,recordOutputPublication,saveSuitePublication} from '../src/server/publication.ts';
const folder=mkdtempSync(join(tmpdir(),'every-inch-publication-'));
process.env.EVERY_INCH_DB_PATH=join(folder,'state.sqlite');
process.env.EVERY_INCH_ASSET_DIR=join(folder,'evidence');
delete process.env.VERCEL;delete process.env.EVERY_INCH_READONLY_DEMO;
let admin:User,editor:User,adminCookie='',editorCookie='',privateSuite:EvaluationSuite;
const secret='SYNTHETIC_PRIVATE_CANARY_84291';
async function api(path:string,method='GET',payload?:unknown,cookie=adminCookie){const r=await handleApi(new Request('http://localhost:3000/api/'+path,{method,headers:{'Content-Type':'application/json','X-Every-Inch-CSRF':'1',...(cookie?{cookie}:{})},...(payload!==undefined?{body:JSON.stringify(payload)}:{})}));return {status:r.status,json:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0]};}
before(async()=>{
    initializeCatalog();admin=createUser('publication-admin@unit.local','Strong-test-password-123','Admin','admin');editor=createUser('publication-editor@unit.local','Strong-test-password-123','Editor','editor');
    adminCookie=(await api('auth/login','POST',{email:admin.email,password:'Strong-test-password-123'},'')).cookie!;
    editorCookie=(await api('auth/login','POST',{email:editor.email,password:'Strong-test-password-123'},'')).cookie!;
    const seed=CATALOG.suites[0];privateSuite={...structuredClone(seed),version:seed.version+1,prompt:secret+' prompt',cases:seed.cases.map((c,i)=>({...c,title:secret+' customer title '+i,input:secret+' input '+i,expected:secret+' expected '+i,license:secret+' private license '+i}))};
    saveProtocol(privateSuite,seed.version,admin);
});
after(()=>closeDatabase());
test('only exact known original hashes are public; a new version stays private without modifying frozen packets',()=>{
    const versions=getPublications().suites;
    assert.equal(versions.find(p=>p.suiteId===privateSuite.id&&p.suiteVersion===1)?.materialsPublic,true);
    assert.equal(versions.find(p=>p.suiteId===privateSuite.id&&p.suiteVersion===privateSuite.version)?.materialsPublic,false);
    const old=getSuite(privateSuite.id,1)!;
    assert.equal(publicSuite(old).materialsVisibility,'public');
    assert.equal(publicSuite(old).prompt,old.prompt);
    const row=db().prepare('SELECT body,hash FROM eval_suite_versions WHERE suite_id=? AND version=?').get(privateSuite.id,privateSuite.version)!;
    assert.equal(String(row.body),JSON.stringify(privateSuite));assert.equal(row.hash,hash(privateSuite));
    assert.equal(publicSuite(privateSuite).prompt,PRIVATE_MATERIAL);
    assert.equal(row.hash,hash(privateSuite));
});
test('all public catalog, report and API surfaces hide private input, expected answer and prompt while admin retains originals',async()=>{
    const publicCatalog=await getCatalog();
    assert.equal(publicCatalog.suites.find(s=>s.id===privateSuite.id)!.materialsVisibility,'private');
    for(const value of [publicCatalog,await getSuites(),await getPublicSuite(privateSuite.id),getEvaluationReport(privateSuite.id),
        (await api('evaluations')).json,(await api('evaluations/'+privateSuite.id)).json,
        (await api('evaluations/'+privateSuite.id+'/compare?target_ids='+privateSuite.candidates.slice(0,2).map(c=>c.id).join(','))).json])assert.equal(JSON.stringify(value).includes(secret),false);
    const report=getEvaluationReport(privateSuite.id);assert.equal(report.protocolHash,hash(privateSuite));assert.equal(report.suite.prompt,PRIVATE_MATERIAL);assert.ok(report.suite.cases.every((c,index)=>c.input===PRIVATE_MATERIAL&&c.expected===PRIVATE_MATERIAL&&c.title===`未公开案例 ${index+1}`&&c.license==='材料授权与公开范围尚未确认。'&&c.id===privateSuite.cases[index].id));
    assert.equal(getOverview().suiteVersions.find(s=>s.id===privateSuite.id&&s.version===privateSuite.version)!.prompt,secret+' prompt');
    assert.equal(readCatalog().suites.find(s=>s.id===privateSuite.id)!.prompt,secret+' prompt');
    assert.ok(JSON.stringify((await api('admin/overview')).json).includes(secret));
});
test('publication controls require admin role and exact CAS; failed decisions leave metadata and frozen hash unchanged',async()=>{
    assert.equal((await api('admin/publication','GET',undefined,'')).status,401);
    assert.equal((await api('admin/publication','GET',undefined,editorCookie)).status,403);
    const before=getPublications().suites.find(p=>p.suiteId===privateSuite.id&&p.suiteVersion===privateSuite.version)!;
    const body={suiteId:privateSuite.id,suiteVersion:privateSuite.version,materialsPublic:true,reason:'Original synthetic canary reviewed for software publication test only',expectedVersion:before.version};
    assert.equal((await api('admin/publication','POST',body,editorCookie)).status,403);
    const replies=await Promise.all([api('admin/publication','POST',body),api('admin/publication','POST',{...body,materialsPublic:false})]);
    assert.equal(replies.filter(r=>r.status===200).length,1);assert.equal(replies.filter(r=>r.status===409).length,1);
    const saved=getPublications().suites.find(p=>p.suiteId===privateSuite.id&&p.suiteVersion===privateSuite.version)!;
    const audits=Number(db().prepare("SELECT count(*) n FROM audit_logs WHERE action='publication.materials'").get()!.n);
    const stale=await api('admin/publication','POST',body);assert.equal(stale.json.error.code,'VERSION_CONFLICT');
    assert.deepEqual(getPublications().suites.find(p=>p.suiteId===privateSuite.id&&p.suiteVersion===privateSuite.version),saved);
    assert.equal(Number(db().prepare("SELECT count(*) n FROM audit_logs WHERE action='publication.materials'").get()!.n),audits);
    assert.equal(db().prepare('SELECT hash FROM eval_suite_versions WHERE suite_id=? AND version=?').get(privateSuite.id,privateSuite.version)!.hash,hash(privateSuite));
    // Withdrawal must not be undone by lazy seed recognition or another public GET.
    const old=getPublications().suites.find(p=>p.suiteId===privateSuite.id&&p.suiteVersion===1)!;
    saveSuitePublication(admin,{suiteId:old.suiteId,suiteVersion:old.suiteVersion,materialsPublic:false,reason:'Withdraw original seed during publication software test',expectedVersion:old.version});
    assert.equal(publicSuite(getSuite(old.suiteId,old.suiteVersion)!).materialsVisibility,'private');
    assert.equal(getPublications().suites.find(p=>p.suiteId===old.suiteId&&p.suiteVersion===old.suiteVersion)!.materialsPublic,false);
});
function recordedRun(){
    const suite=CATALOG.suites[1];const job=createEvaluationJob(admin,{suiteId:suite.id,candidateIds:[suite.candidates[0].id],caseIds:[suite.cases[0].id],repetitions:1,environment:'fixture',mode:'manual',idempotencyKey:'publication-'+crypto.randomUUID()});
    const run=initializeRuns(job)[0];const asset=createAsset(admin,new TextEncoder().encode('Original fixture proof, no private customer data.'),{filename:'fixture.txt',mime:'text/plain',environment:'fixture',origin:'demo_fixture',license:'Project original synthetic fixture for software test only',redacted:true});
    manualResult(admin,{runId:run.id,output:secret+' inline output',gates:Object.fromEntries(suite.gates.map(g=>[g.id,'pass'])),scores:Object.fromEntries(suite.dimensions.map(d=>[d.id,{value:null,evidence:secret+' score prose'}])),evidenceIds:[asset.id],elapsedMs:5,humanMinutes:null,cost:0,failure:null});return {id:run.id,suite};
}
test('redacted attachments do not authorize inline text; confirm requires explicit outputRedacted true',async()=>{
    const run=recordedRun(),body={runId:run.id,decision:'confirmed',reason:'Synthetic fixture prose independently reviewed for software test only'};
    for(const flag of [undefined,false]){const response=await api('admin/review','POST',{...body,...(flag!==undefined?{outputRedacted:flag}:{})});assert.equal(response.status,422);assert.equal(response.json.error.code,'OUTPUT_REDACTION_REQUIRED');}
    assert.equal(listRuns().find(r=>r.id===run.id)!.reviewStatus,'pending');assert.equal(getEvaluationReport(run.suite.id,'fixture').runs.some(r=>r.id===run.id),false);
    assert.equal((await api('admin/review','POST',{...body,outputRedacted:true})).status,200);
    const published=getEvaluationReport(run.suite.id,'fixture').runs.find(r=>r.id===run.id)!;assert.equal(published.output,secret+' inline output');assert.equal(published.outputVisibility,'public');
    assert.equal(getPublications().runOutputs.find(r=>r.runId===run.id)!.outputRedacted,true);
});
test('historical outputs without consent and changed prose stay hidden; rejected review needs no output consent',async()=>{
    const run=recordedRun();await api('admin/review','POST',{runId:run.id,decision:'confirmed',reason:'Synthetic original output reviewed in current software test',outputRedacted:true});
    db().prepare('DELETE FROM run_output_publication WHERE run_id=?').run(run.id);
    const legacy=getEvaluationReport(run.suite.id,'fixture').runs.find(r=>r.id===run.id)!;
    assert.equal(legacy.outputVisibility,'private');assert.equal(legacy.output,PRIVATE_OUTPUT);assert.equal(JSON.stringify(legacy).includes(secret),false);
    assert.equal(listRuns().find(r=>r.id===run.id)!.output,secret+' inline output');
    await api('admin/review','POST',{runId:run.id,decision:'confirmed',reason:'Synthetic original output reviewed again for integrity test',outputRedacted:true});
    const raw=listRuns().find(r=>r.id===run.id)!;db().prepare('UPDATE eval_runs SET body=? WHERE id=?').run(JSON.stringify({...raw,scores:{...raw.scores,[run.suite.dimensions[0].id]:{value:null,evidence:secret+' changed'}}}),run.id);
    assert.equal(getEvaluationReport(run.suite.id,'fixture').runs.find(r=>r.id===run.id)!.outputVisibility,'private');
    const rejected=await api('admin/review','POST',{runId:run.id,decision:'rejected',reason:'Synthetic fixture rejected without publishing output text'});assert.equal(rejected.status,200);assert.equal(getPublications().runOutputs.find(r=>r.runId===run.id)!.outputRedacted,false);
});
test('domain publication writes check persisted roles, rejecting forged and stale user objects without changes',()=>{
    const reader=createUser('publication-reader@unit.local','Strong-test-password-123','Reader');
    const run=listRuns().find(r=>r.environment==='fixture')!;
    const old=getPublications().suites.find(p=>p.suiteId===privateSuite.id&&p.suiteVersion===privateSuite.version)!;
    const input={suiteId:privateSuite.id,suiteVersion:privateSuite.version,materialsPublic:true,reason:'Synthetic authorized publication test',expectedVersion:old.version};
    const state=()=>({suites:db().prepare('SELECT * FROM suite_publication ORDER BY suite_id,suite_version').all(),outputs:db().prepare('SELECT * FROM run_output_publication ORDER BY run_id').all(),audit:db().prepare('SELECT * FROM audit_logs ORDER BY id').all()});
    const before=state();
    for(const forged of [{...reader,role:'admin' as const},{...editor,role:'admin' as const},{...admin,id:'nonexistent-publication-admin'}])assert.throws(()=>saveSuitePublication(forged,input),{code:'FORBIDDEN',status:403});
    for(const forged of [{...reader,role:'editor' as const},{...admin,id:'nonexistent-publication-editor'}])assert.throws(()=>recordOutputPublication(forged,run,true),{code:'FORBIDDEN',status:403});
    // An already loaded User object cannot retain a role revoked in the database.
    db().prepare("UPDATE users SET role='user' WHERE id=?").run(editor.id);
    assert.throws(()=>recordOutputPublication(editor,run,true),{code:'FORBIDDEN',status:403});
    db().prepare("UPDATE users SET role='editor' WHERE id=?").run(editor.id);
    assert.deepEqual(state(),before);
    recordOutputPublication(editor,run,false);
    assert.equal(db().prepare('SELECT actor_id FROM run_output_publication WHERE run_id=?').get(run.id)!.actor_id,editor.id);
});
test('domain publication writes reject both read-only preview modes before opening or mutating storage',()=>{
    const d=db(),run=listRuns().find(r=>r.environment==='fixture')!;
    const publication=getPublications().suites.find(p=>p.suiteId===privateSuite.id&&p.suiteVersion===privateSuite.version)!;
    const state=()=>({suites:d.prepare('SELECT * FROM suite_publication ORDER BY suite_id,suite_version').all(),outputs:d.prepare('SELECT * FROM run_output_publication ORDER BY run_id').all(),audit:d.prepare('SELECT * FROM audit_logs ORDER BY id').all()});
    const before=state();
    const priorReadOnly=process.env.EVERY_INCH_READONLY_DEMO,priorVercel=process.env.VERCEL;
    try {
        for(const key of ['EVERY_INCH_READONLY_DEMO','VERCEL']) {
            process.env[key]='1';
            assert.throws(()=>saveSuitePublication(admin,{suiteId:publication.suiteId,suiteVersion:publication.suiteVersion,materialsPublic:true,reason:'Readonly writes must never be persisted',expectedVersion:publication.version}),{code:'READ_ONLY_PREVIEW',status:503});
            assert.throws(()=>recordOutputPublication(editor,run,true),{code:'READ_ONLY_PREVIEW',status:503});
            assert.deepEqual(state(),before);
            delete process.env[key];
        }
    } finally {
        if(priorReadOnly===undefined)delete process.env.EVERY_INCH_READONLY_DEMO;else process.env.EVERY_INCH_READONLY_DEMO=priorReadOnly;
        if(priorVercel===undefined)delete process.env.VERCEL;else process.env.VERCEL=priorVercel;
    }
});
