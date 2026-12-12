import { createHash, randomUUID } from 'node:crypto';
import type { Catalog, EvaluationRun, EvaluationSuite, User } from '../lib/domain.ts';
import { db, previewMode, transaction } from './db.ts';
import { assert } from './errors.ts';

export const PRIVATE_MATERIAL = '此材料尚未获准公开，请联系管理员核对授权与脱敏。';
export const PRIVATE_OUTPUT = '此运行正文尚未单独确认脱敏，暂不公开。';
const digest = (value: unknown) => createHash('sha256').update(typeof value === 'string' ? value : JSON.stringify(value)).digest('hex');

// Fixed hashes reviewed on 2026-11-01. Do not derive this allowlist from mutable catalog data.
// Every packet below is project-authored synthetic material, not a customer or external document.
const ORIGINAL_SEED_HASHES = new Set([
    '46268ccbb4dfad0bb209b1a0e9eeac4f1e28453391471ac298ead043db80f5de',
    'd20df827ac5448df24feedd0eec957bb740bd7f7af32f8eef5aba8e0597bbdcb',
    '41387fe6b5b8cc9270b27a40d7e5f736df082e30c2c472d4b9b37daddd23f17a',
    '40cd27f70cceb138ba946f67779d6556d91ea8b5e310093370ab5c0c433ae402',
    '1095821c631a88e1587e91ece99e1a27f1af18b5ef65e545dbf1164d9411561c',
    'a560807ef63336e013e17c691c78ca41e1e2a1efedd436861935aa2d5a042b19',
    'ea9bec584fcdac9fdf5aa957486a26aad1a815004537d78b9ba4bc9af1cfc508',
    'b31c5ee14847e55b236cbc9e597af8c7e6825c9be82136791fff538808ec5158',
    '6c2fb6b605803bae8bc7c00ae146a32a3e3d2d8334cf5f6bcc705ce7c88578d2',
    '736e62f6b2cc975d465ae160dcb2b8eeab19d519150936cdd9a471561c36ddd8',
    'd0b886af80cd047800ecad70a75aecf734bcb23cfacf04c80fad2bf8b8e409db',
]);
const ORIGINAL_LICENSE = '本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。';
export interface SuitePublication {
    suiteId: string; suiteVersion: number; protocolHash: string; materialsPublic: boolean;
    reason: string; actorId: string | null; version: number; updatedAt: string;
}
export interface RunOutputPublication {
    runId: string; outputRedacted: boolean; outputHash: string; actorId: string; version: number; updatedAt: string;
}
function suiteRow(row: Record<string, unknown>): SuitePublication {
    return { suiteId:String(row.suite_id),suiteVersion:Number(row.suite_version),protocolHash:String(row.protocol_hash),materialsPublic:Boolean(row.materials_public),reason:String(row.reason),actorId:row.actor_id===null?null:String(row.actor_id),version:Number(row.version),updatedAt:String(row.updated_at) };
}
function outputRow(row: Record<string, unknown>): RunOutputPublication {
    return {runId:String(row.run_id),outputRedacted:Boolean(row.output_redacted),outputHash:String(row.output_hash),actorId:String(row.actor_id),version:Number(row.version),updatedAt:String(row.updated_at)};
}
function requirePublicationActor(actor:User,adminOnly:boolean) {
    assert(!previewMode(),503,'READ_ONLY_PREVIEW','此预览不含持久数据库，写入已关闭。请在本地持久环境运行。');
    const persisted=db().prepare('SELECT role FROM users WHERE id=?').get(actor.id);
    assert(persisted&&(adminOnly?persisted.role==='admin':persisted.role==='editor'||persisted.role==='admin'),403,'FORBIDDEN',adminOnly?'只有管理员可以批准评测材料公开。':'运行正文发布需要编辑或管理员权限。');
}
function ensureSuite(suite: EvaluationSuite): SuitePublication {
    const protocolHash=digest(suite);
    const existing = db().prepare('SELECT * FROM suite_publication WHERE suite_id=? AND suite_version=?').get(suite.id,suite.version);
    if (existing) {
        const publication = suiteRow(existing);
        return { ...publication, materialsPublic: publication.materialsPublic && publication.protocolHash === protocolHash };
    }
    const original=ORIGINAL_SEED_HASHES.has(protocolHash)&&suite.cases.every(c=>c.license===ORIGINAL_LICENSE);
    db().prepare('INSERT OR IGNORE INTO suite_publication(suite_id,suite_version,protocol_hash,materials_public,reason,actor_id,version,updated_at) VALUES(?,?,?,?,?,NULL,1,?)').run(suite.id,suite.version,protocolHash,original?1:0,original?'已核对固定种子哈希；本项目原创合成材料，无客户或第三方私有文档。':'默认私有；尚未单独确认材料授权、脱敏及公开范围。',new Date().toISOString());
    const publication=suiteRow(db().prepare('SELECT * FROM suite_publication WHERE suite_id=? AND suite_version=?').get(suite.id,suite.version)!);
    // A mismatched metadata hash must fail closed even after a database repair/import.
    return {...publication,materialsPublic:publication.materialsPublic&&publication.protocolHash===protocolHash};
}
export function getPublications() {
    for(const row of db().prepare('SELECT body FROM eval_suite_versions').all())ensureSuite(JSON.parse(String(row.body)) as EvaluationSuite);
    return {suites:db().prepare('SELECT * FROM suite_publication ORDER BY suite_id,suite_version').all().map(suiteRow),runOutputs:db().prepare('SELECT * FROM run_output_publication ORDER BY updated_at DESC').all().map(outputRow)};
}
export function saveSuitePublication(actor:User,input:{suiteId:string;suiteVersion:number;materialsPublic:boolean;reason:string;expectedVersion:number}) {
    requirePublicationActor(actor,true);
    assert(input.reason.trim().length>=5,422,'PUBLICATION_REASON_REQUIRED','请记录材料授权、脱敏与公开范围的核对依据。');
    return transaction(()=>{
        const row=db().prepare('SELECT body FROM eval_suite_versions WHERE suite_id=? AND version=?').get(input.suiteId,input.suiteVersion);
        assert(row,404,'NOT_FOUND','指定版本的冻结协议不存在。');
        const suite=JSON.parse(String(row.body)) as EvaluationSuite,old=ensureSuite(suite);
        assert(input.expectedVersion===old.version,409,'VERSION_CONFLICT','公开权限已更新，请重新载入核对后保存。');
        const time=new Date().toISOString();
        const change=db().prepare('UPDATE suite_publication SET materials_public=?,reason=?,actor_id=?,version=version+1,updated_at=? WHERE suite_id=? AND suite_version=? AND version=?').run(input.materialsPublic?1:0,input.reason.trim(),actor.id,time,suite.id,suite.version,old.version);
        assert(Number(change.changes)===1,409,'VERSION_CONFLICT','公开权限已更新，请重新载入。');
        const saved=suiteRow(db().prepare('SELECT * FROM suite_publication WHERE suite_id=? AND suite_version=?').get(suite.id,suite.version)!);
        db().prepare('INSERT INTO audit_logs VALUES(?,?,?,?,?,?,?,?,?)').run(randomUUID(),actor.id,'publication.materials','suite',`${suite.id}:${suite.version}`,JSON.stringify(old),JSON.stringify(saved),randomUUID(),time);
        return saved;
    });
}
export function publicSuite(suite: EvaluationSuite): EvaluationSuite {
    const materialsPublic=ensureSuite(suite).materialsPublic;
    return {...suite,materialsVisibility:materialsPublic?'public':'private',prompt:materialsPublic?suite.prompt:PRIVATE_MATERIAL,cases:suite.cases.map((c,index)=>({...c,title:materialsPublic?c.title:`未公开案例 ${index+1}`,license:materialsPublic?c.license:'材料授权与公开范围尚未确认。',input:materialsPublic?c.input:PRIVATE_MATERIAL,expected:materialsPublic?c.expected:PRIVATE_MATERIAL}))};
}
export function publicCatalog(catalog:Catalog):Catalog {return {...catalog,suites:catalog.suites.map(publicSuite)};}

// Bind consent to every prose field rendered beside the output, not only to attachment metadata.
function outputDigest(run:EvaluationRun) {return digest({output:run.output,failure:run.failure,scores:run.scores,reviewReason:run.reviewReason});}
export function recordOutputPublication(actor:User,run:EvaluationRun,outputRedacted:boolean) {
    requirePublicationActor(actor,false);
    db().prepare('INSERT INTO run_output_publication(run_id,output_redacted,output_hash,actor_id,version,updated_at) VALUES(?,?,?,?,1,?) ON CONFLICT(run_id) DO UPDATE SET output_redacted=excluded.output_redacted,output_hash=excluded.output_hash,actor_id=excluded.actor_id,version=run_output_publication.version+1,updated_at=excluded.updated_at').run(run.id,outputRedacted?1:0,outputDigest(run),actor.id,new Date().toISOString());
}
export function publicRun(run:EvaluationRun):EvaluationRun {
    const row=db().prepare('SELECT output_redacted,output_hash FROM run_output_publication WHERE run_id=?').get(run.id);
    const visible=Boolean(row?.output_redacted)&&row?.output_hash===outputDigest(run);
    return {...run,outputVisibility:visible?'public':'private',output:visible?run.output:PRIVATE_OUTPUT,failure:visible?run.failure:null,scores:visible?run.scores:Object.fromEntries(Object.entries(run.scores).map(([id,score])=>[id,{...score,evidence:PRIVATE_OUTPUT}])),reviewReason:visible?run.reviewReason:null,operatorId:'operator',reviewerId:run.reviewerId?'reviewer':null};
}
