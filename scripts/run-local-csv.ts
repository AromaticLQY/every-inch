import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { deepStrictEqual, strictEqual } from 'node:assert';
import { createUser } from '../src/server/auth.ts';
import { createAsset } from '../src/server/assets.ts';
import { recordLocalRun } from '../src/server/execution.ts';
import { getSuite, hash, initializeCatalog } from '../src/server/repository.ts';

const dir=resolve('fixtures/csv');
const bytes=readFileSync(resolve(dir,'manifest.json'));
const manifest=JSON.parse(bytes.toString()) as {cases:{id:string;file:string;sha256:string;expectedFile:string;expectedSha256:string;expected:Record<string,unknown>}[]};
const sha=(value:Uint8Array)=>createHash('sha256').update(value).digest('hex');
initializeCatalog();
const suite=getSuite('eval-csv-clean');
if(!suite)throw new Error('CSV protocol is missing');
const python=spawnSync('python3',['--version'],{encoding:'utf8'});
if(python.status!==0)throw new Error('Python 3 is required; no run created');
const batch=randomUUID();
// One disclosed machine operator, never a fabricated independent human reviewer.
const operator=createUser(`local-csv-${batch}@example.invalid`,randomBytes(24).toString('base64url'),'本地 CSV 运行器（非人工评委）','editor');
const results=[];
const evidenceDir=resolve('evidence/live-csv',batch);
mkdirSync(evidenceDir,{recursive:true});
for(const test of manifest.cases){
 const input=readFileSync(resolve(dir,test.file)),expectedFile=readFileSync(resolve(dir,test.expectedFile));
 strictEqual(sha(input),test.sha256,'Frozen input hash changed');
 strictEqual(sha(expectedFile),test.expectedSha256,'Frozen expected output hash changed');
 strictEqual(suite.cases.find(c=>c.id===test.id)?.input,input.toString(),'Protocol and input bytes differ');
 for(let repetition=1;repetition<=3;repetition++){
  const startedAt=new Date().toISOString();
  const execution=spawnSync('python3',['jobs/adapters/csv_clean.py'],{input,encoding:'utf8',timeout:5000});
  const endedAt=new Date().toISOString();
  let checked=false,output:Record<string,unknown>|null=null,failure:string|null=null;
  try{
   strictEqual(execution.status,0,execution.stderr||'Python process failed');
   output=JSON.parse(execution.stdout);
   const {csv,...actual}=output!;
   deepStrictEqual(actual,test.expected);
   strictEqual(csv,expectedFile.toString());
   checked=true;
  }catch(error){failure=error instanceof Error?error.message:'Validation failed';}
  const evidence={batch,caseId:test.id,repetition,startedAt,endedAt,environment:'live',executionMode:'manual',origin:'first_party_test',
   implementation:'Original local deterministic Python csv + Decimal recipe, not a model API or named AI app test',
   python:python.stdout.trim(),inputHash:test.sha256,outputHash:sha(Buffer.from(execution.stdout)),protocolHash:hash(suite),
   actual:output,stdout:execution.stdout,stderr:execution.stderr,exitCode:execution.status,automaticChecksPassed:checked,failure,
   humanReview:'pending',humanBaselineMinutes:null,totalHumanMinutes:null,localInvocationCost:0,currency:'USD',
   costScope:'No paid external service invoked; does not include machine ownership or human review costs'};
  const asset=createAsset(operator,Buffer.from(JSON.stringify(evidence,null,2)),{filename:`${test.id}-run-${repetition}.json`,mime:'application/json',environment:'live',origin:'first_party_test',license:manifest.cases.length?'Original synthetic cases and original local execution evidence; redistribution permitted.':'',redacted:true});
  const run=recordLocalRun(operator,{suiteId:suite.id,candidateIds:['csv-clean-python-csv'],caseIds:manifest.cases.map(c=>c.id),repetitions:3,environment:'live',mode:'manual',idempotencyKey:`csv:${batch}`,candidateId:'csv-clean-python-csv',caseId:test.id,repetition,
   output:typeof output?.csv==='string'?output.csv:execution.stdout,gates:Object.fromEntries(suite.gates.map(g=>[g.id,checked?'pass':'fail'])),
   scores:Object.fromEntries(suite.dimensions.map(d=>[d.id,{value:null,evidence:'只有自动规则检查；尚未进行人工适用性评分。'}])),evidenceAssetId:asset.id,startedAt,endedAt,cost:0});
  const filename=`evidence/live-csv/${batch}/${test.id}-run-${repetition}.json`;
  writeFileSync(filename,JSON.stringify({...evidence,runId:run.id,evidenceId:asset.id},null,2)+'\n');
  results.push({caseId:test.id,repetition,runId:run.id,evidenceId:asset.id,automaticChecksPassed:checked,elapsedMs:Date.parse(endedAt)-Date.parse(startedAt),filename});
 }
}
const report={batch,kind:'actual_local_recipe_execution',candidate:'Python csv + Decimal local recipe',uniqueCases:manifest.cases.length,repetitions:3,totalRuns:results.length,automaticPasses:results.filter(r=>r.automaticChecksPassed).length,subjectiveScores:null,humanReview:'pending',publiclyPublished:false,baselineMinutes:null,manifestHash:sha(bytes),protocolHash:hash(suite),results};
writeFileSync(resolve(evidenceDir,'summary.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
if(report.automaticPasses!==report.totalRuns)process.exitCode=1;
