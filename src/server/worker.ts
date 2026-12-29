import { randomUUID } from 'node:crypto';
import type { Source } from '../lib/domain.ts';
import { db, parse } from './db.ts';
import { AppError, assert } from './errors.ts';
import { audit, hash, initializeCatalog, now, readCatalog } from './repository.ts';
import { claimJob, failJob, finishJob, heartbeat } from './queue.ts';
import { initializeRuns } from './execution.ts';
import { safeFetch } from './security.ts';
import { aiConfigured, draftSource } from './ai.ts';
import { fetchSourceDocument, recordSourceRevision } from './source-freshness.ts';
interface WorkerAdapters { fetchSource: typeof safeFetch; draft: typeof draftSource; aiEnabled: typeof aiConfigured; }
/** Adapter overrides are internal test seams; no HTTP caller can inject them. */
export async function processOneJob(workerId = `worker-${process.pid}`, adapters:Partial<WorkerAdapters>={}) {
    initializeCatalog();
    const claim=claimJob(workerId);
    if(!claim)return null;
    const {job,token}=claim;
    const timer=setInterval(()=>{heartbeat(job.id,token);},10000);
    try {
        if(job.kind==='evaluation') {
            initializeRuns(job);
            return finishJob(job.id,token,'waiting_review');
        }
        assert(job.kind==='ingestion',422,'UNKNOWN_JOB','未知任务类型。');
        const source=parse<Source>(db().prepare('SELECT body FROM sources WHERE id=?').get(String(job.payload.sourceId)));
        assert(source?.active,422,'SOURCE_DISABLED','来源已停用。');
        const requestedUrl=String(job.payload.url);
        let text:string,canonical:string;
        if(job.environment==='fixture') {
            text='演示样例，非真实采集。示例产品新增结构化导出，可用于把会议记录整理成行动清单；尚未实测。';
            // A synthetic namespace prevents a fixture packet from claiming the live URL's canonical identity.
            canonical=`https://fixture.every-inch.invalid/source/${hash(requestedUrl)}`;
        } else {
            assert(source.ingest!=='manual'&&['allowed','open','verified_open','permitted'].includes(source.licenseStatus),422,'SOURCE_PERMISSION_PENDING','该来源仅允许人工录入，或采集许可尚待核实。');
            const fetched=await fetchSourceDocument(source,requestedUrl,{fetcher:adapters.fetchSource,canCommit:()=>heartbeat(job.id,token)});
            text=fetched.text;
            canonical=fetched.canonical;
        }
        assert(heartbeat(job.id,token),409,'LEASE_LOST','任务租约失效，未提交旧结果。');
        const old=db().prepare('SELECT id,source_id,canonical_url,content_hash,body,status FROM source_items WHERE canonical_url=?').get(canonical);
        const oldPacket=old?JSON.parse(String(old.body)) as Record<string,unknown>:null;
        // A different job must not overwrite an already reviewed or manually handled source packet.
        if(old&&oldPacket?.processingJobId!==job.id) {
            if(job.environment==='live'&&old.source_id===source.id&&oldPacket?.environment==='live') {
                const revisionId=recordSourceRevision(source.id,old,text,job.id);
                if(revisionId)return finishJob(job.id,token,'waiting_review');
            }
            audit(null,'source.duplicate','source',source.id,null,{jobId:job.id,existingItemId:old.id,environment:job.environment});
            return finishJob(job.id,token,'waiting_review');
        }
        // A crash between persisting a valid AI draft and finishing its job must not spend twice.
        const previousChecks=oldPacket?.aiChecks as Record<string,unknown>|undefined;
        if(oldPacket?.ai&&previousChecks?.screened===true&&previousChecks.translated===true&&previousChecks.titled===true)return finishJob(job.id,token,'waiting_review');
        const itemId=old?String(old.id):randomUUID();
        const originalText=typeof oldPacket?.originalText==='string'?oldPacket.originalText:text;
        const packet:Record<string,unknown>={environment:job.environment,origin:job.environment==='fixture'?'demo_fixture':'source_document',requestedUrl,originalText,processingJobId:job.id,ai:null,aiChecks:{screened:false,translated:false,titled:false},note:job.environment==='fixture'?'演示输入，非真实采集':'已保存原始来源；筛选、翻译和中文标题未完成，不进入公开流'};
        if(!old) db().prepare('INSERT INTO source_items VALUES(?,?,?,?,?,?,?,?)').run(itemId,source.id,canonical,hash(originalText),'fetched',JSON.stringify(packet),now(),now());
        let status='needs_review';
        if(job.environment==='live'&&(adapters.aiEnabled??aiConfigured)()) {
            try {
                const result=await (adapters.draft??draftSource)(originalText,readCatalog().tasks.map(task=>task.id));
                assert(heartbeat(job.id,token),409,'LEASE_LOST','任务租约失效，未提交旧草稿。');
                packet.ai=result;
                packet.aiChecks={screened:true,translated:true,titled:true};
                packet.note='AI 草稿待人工审核，尚未发布。';
                status=result.draft.relevant?'needs_review':'rejected';
            } catch(error) {
                // Persist a recoverable raw packet even when AI quota, translation or schema validation fails.
                if(heartbeat(job.id,token))db().prepare('UPDATE source_items SET status=?,body=?,updated_at=? WHERE id=?').run('failed',JSON.stringify({...packet,aiError:error instanceof AppError?error.code:'AI_DEPENDENCY_FAILURE',note:'AI 处理失败；原始来源已保留，未发布。'}),now(),itemId);
                throw error;
            }
        }
        assert(heartbeat(job.id,token),409,'LEASE_LOST','任务租约失效，未提交旧结果。');
        db().prepare('UPDATE source_items SET status=?,body=?,updated_at=? WHERE id=?').run(status,JSON.stringify(packet),now(),itemId);
        audit(null,'source.ingested','source',source.id,null,{jobId:job.id,status,environment:job.environment});
        return finishJob(job.id,token,'waiting_review');
    } catch(error) {
        const retryable=error instanceof AppError?[429,502,503,504].includes(error.status):true;
        const delay=error instanceof AppError&&error.details&&typeof error.details==='object'&&'retryAfterSeconds' in error.details?Number(error.details.retryAfterSeconds)*1000:0;
        try{return failJob(job.id,token,error instanceof AppError?`${error.code}: ${error.message}`:'DEPENDENCY_FAILURE',retryable,delay);}catch{return null;}
    } finally {clearInterval(timer);}
}
