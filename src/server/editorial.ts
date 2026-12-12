import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { Source, Update, User } from '../lib/domain.ts';
import { db, transaction } from './db.ts';
import { assert } from './errors.ts';
import { audit, hash, initializeCatalog, now, requireWritable } from './repository.ts';
import { checkedUrl } from './security.ts';
import { checkRevisionContent, revisionContentFingerprint } from './revision-content.ts';

type SourceItemRow = { id:string;source_id:string;canonical_url:string;content_hash:string;status:string;body:string;created_at:string;updated_at:string };
const reviewSchema=z.object({decision:z.enum(['accept','return','reject','merge']),reason:z.string().trim().min(5).max(5000),expectedUpdatedAt:z.string().min(1),contentId:z.string().min(1).max(150).optional(),expectedContentVersion:z.number().int().positive().optional(),mergeIntoId:z.string().min(1).max(150).optional(),targetExpectedUpdatedAt:z.string().min(1).optional(),idempotencyKey:z.string().min(8).max(150)}).strict();
export type SourceReviewInput=z.infer<typeof reviewSchema>;
function authorize(actor:User){initializeCatalog();const user=db().prepare('SELECT role FROM users WHERE id=?').get(actor.id);assert(user&&['editor','admin'].includes(String(user.role)),403,'FORBIDDEN','需要编辑权限。');}
function rowFor(id:string){const row=db().prepare('SELECT * FROM source_items WHERE id=?').get(id) as SourceItemRow|undefined;assert(row,404,'NOT_FOUND','这条来源候选不存在。');return row;}
function environment(row:SourceItemRow){const body=JSON.parse(row.body) as {environment?:unknown};return body.environment==='fixture'?'fixture':body.environment==='live'?'live':'unknown';}
function itemView(row:SourceItemRow){return {...row,body:JSON.parse(row.body) as Record<string,unknown>};}
function monotonic(previous:string){return new Date(Math.max(Date.now(),Date.parse(previous)+1)).toISOString();}

export function getSourceReview(actor:User,id:string){authorize(actor);const item=rowFor(id);const linked=db().prepare('SELECT c.id,c.status,c.version,c.body FROM source_item_content x JOIN content_items c ON c.id=x.content_id WHERE x.source_item_id=?').get(id);const relations=db().prepare("SELECT l.relation,l.source_item_id,l.related_item_id,s.* FROM source_item_links l JOIN source_items s ON s.id=CASE WHEN l.source_item_id=? THEN l.related_item_id ELSE l.source_item_id END WHERE l.source_item_id=? OR l.related_item_id=?").all(id,id,id);
 const linkedBody=linked?JSON.parse(String(linked.body)) as Update:null;
 const revisionRow=linkedBody?.sourceRevisionId?db().prepare('SELECT id,original_text,previous_text,captured_at,content_hash FROM source_fetch_revisions WHERE id=?').get(linkedBody.sourceRevisionId):undefined;
 const revision=revisionRow&&linkedBody?{id:String(revisionRow.id),originalText:String(revisionRow.original_text),previousText:String(revisionRow.previous_text),capturedAt:String(revisionRow.captured_at),contentHash:String(revisionRow.content_hash),reviewed:Boolean(db().prepare('SELECT 1 FROM source_revision_approvals WHERE revision_id=? AND content_id=? AND content_fingerprint=? LIMIT 1').get(linkedBody.sourceRevisionId!,linkedBody.id,revisionContentFingerprint(linkedBody)))}:null;
 return {item:itemView(item),revision,linkedContent:linked?{id:String(linked.id),status:String(linked.status),version:Number(linked.version),body:JSON.parse(String(linked.body)) as Record<string,unknown>}:null,relatedItems:relations.map(r=>({id:String(r.id),canonical_url:String(r.canonical_url),status:String(r.status),environment:environment(r as unknown as SourceItemRow),updated_at:String(r.updated_at),relation:String(r.relation),direction:r.source_item_id===id?'outgoing':'incoming'})),history:db().prepare('SELECT id,actor_id,decision,reason,target_item_id,content_id,before_updated_at,after_updated_at,details,created_at FROM source_item_reviews WHERE source_item_id=? ORDER BY created_at DESC,id').all(id).map(r=>({...r,details:JSON.parse(String(r.details)) as Record<string,unknown>}))};
}

/** A review selects provenance; it never publishes content or promotes vendor claims to tests. */
export function reviewSourceItem(actor:User,id:string,raw:unknown){requireWritable();authorize(actor);const parsed=reviewSchema.safeParse(raw);assert(parsed.success,422,'INVALID_REVIEW','请检查决定、原因和当前候选版本。');const input=parsed.data;
 return transaction(()=>{
  const payloadHash=hash(input),receipt=db().prepare('SELECT payload_hash,response FROM source_review_receipts WHERE source_item_id=? AND receipt_key=?').get(id,input.idempotencyKey);
  if(receipt){assert(receipt.payload_hash===payloadHash,409,'IDEMPOTENCY_CONFLICT','该审核请求编号已用于另一项操作。');return JSON.parse(String(receipt.response)) as ReturnType<typeof getSourceReview>;}
  const item=rowFor(id);assert(item.updated_at===input.expectedUpdatedAt,409,'VERSION_CONFLICT','候选已更新，请保留当前输入并重新核对原文。');
  const linked=db().prepare('SELECT c.id,c.status,c.version,c.body FROM source_item_content x JOIN content_items c ON c.id=x.content_id WHERE x.source_item_id=?').get(id);
  const effectivePublic=linked&&(linked.status==='published'||(['draft','needs_review'].includes(String(linked.status))&&db().prepare("SELECT 1 FROM content_versions WHERE content_id=? AND status='published' LIMIT 1").get(String(linked.id))));
  if(input.decision!=='accept')assert(!effectivePublic,409,'WITHDRAW_CONTENT_FIRST','这条候选仍有有效公开版本，请先撤回该内容，再改变来源审核状态。');
  if(input.decision==='accept'||input.decision==='merge')assert(item.status!=='deduplicated',409,'REOPEN_MERGED_SOURCE','候选已归并，请先退回核对并解除原关系，再改变主记录。');
  let target:SourceItemRow|undefined;
  let revisionApproval:{revisionId:string;contentId:string;version:number;fingerprint:string}|undefined;
  if(input.decision==='accept'){
   assert(environment(item)==='live',422,'FIXTURE_CONTENT_BLOCKED','演示或来源环境不明的候选不能转为普通内容。');
   assert(input.contentId,422,'DRAFT_REQUIRED','请先保存并选择对应的内容草稿。');
   const content=db().prepare('SELECT * FROM content_items WHERE id=?').get(input.contentId);
   assert(content&&['draft','needs_review'].includes(String(content.status)),422,'DRAFT_REQUIRED','只能采纳到已保存的草稿或待审内容。');
   const body=JSON.parse(String(content.body)) as Update;
   const source=db().prepare('SELECT body FROM sources WHERE id=?').get(item.source_id);const hosts=(JSON.parse(String(source?.body)) as {allowHosts:string[]}).allowHosts;
   assert(body.sourceId===item.source_id&&checkedUrl(body.sourceUrl,hosts).href===item.canonical_url,422,'SOURCE_CONTENT_MISMATCH','内容草稿与候选原文不一致。');
   assert(!linked||linked.id===input.contentId,409,'CONTENT_ALREADY_LINKED','候选已绑定另一份内容，不能静默改绑。');
   if(body.sourceRevisionId){
    assert(input.expectedContentVersion===Number(content.version),409,'CONTENT_VERSION_CONFLICT','修订草稿已变化，请重新查看内容后再采纳。');
    checkRevisionContent(body,JSON.parse(String(source!.body)) as Source);
    revisionApproval={revisionId:body.sourceRevisionId,contentId:input.contentId,version:Number(content.version),fingerprint:revisionContentFingerprint(body)};
   }
   db().prepare('INSERT OR IGNORE INTO source_item_content VALUES(?,?,?,?)').run(id,input.contentId,actor.id,now());
  }
  if(input.decision==='merge'){
   assert(input.mergeIntoId&&input.mergeIntoId!==id,422,'INVALID_MERGE','请选择另一条候选作为主记录。');target=rowFor(input.mergeIntoId);
   assert(input.targetExpectedUpdatedAt===target.updated_at,409,'TARGET_VERSION_CONFLICT','主记录已更新，请重新核对两份原文。');
   assert(environment(item)!=='unknown'&&environment(item)===environment(target),422,'ENVIRONMENT_MISMATCH','演示和真实候选不能互相合并。');
   assert(!['rejected','archived','deduplicated'].includes(target.status),422,'INVALID_MERGE_TARGET','请选择仍有效的主记录。');
   const cycle=db().prepare("WITH RECURSIVE parents(id) AS (SELECT ? UNION SELECT l.related_item_id FROM source_item_links l JOIN parents p ON l.source_item_id=p.id WHERE l.relation='duplicate') SELECT id FROM parents WHERE id=?").get(target.id,item.id);assert(!cycle,422,'MERGE_CYCLE','归并关系不能形成循环。');
   assert(!linked||['archived','rejected'].includes(String(linked.status)),409,'CONTENT_ALREADY_LINKED','这条候选还有待审或有效内容，请先撤回或拒绝对应内容，再归并。');
   db().prepare("INSERT INTO source_item_links VALUES(?,?,'duplicate',?,?,?) ON CONFLICT(source_item_id,related_item_id,relation) DO UPDATE SET note=excluded.note,updated_at=excluded.updated_at").run(id,target.id,input.reason,now(),now());
   db().prepare('UPDATE source_items SET updated_at=? WHERE id=? AND updated_at=?').run(monotonic(target.updated_at),target.id,target.updated_at);
  }
  if(input.decision==='return')db().prepare("DELETE FROM source_item_links WHERE source_item_id=? AND relation='duplicate'").run(id);
  const status={accept:'approved',return:'needs_review',reject:'rejected',merge:'deduplicated'}[input.decision],time=monotonic(item.updated_at);
  const updated=db().prepare('UPDATE source_items SET status=?,updated_at=? WHERE id=? AND updated_at=?').run(status,time,id,item.updated_at);assert(Number(updated.changes)===1,409,'VERSION_CONFLICT','候选已更新，未覆盖当前内容。');
  const details={before:{status:item.status,contentHash:item.content_hash},after:{status,contentHash:item.content_hash},sourceBodyChanged:false,...(revisionApproval?{revisionId:revisionApproval.revisionId,contentVersion:revisionApproval.version,contentFingerprint:revisionApproval.fingerprint}:{})};
  const reviewId=randomUUID();
  db().prepare('INSERT INTO source_item_reviews VALUES(?,?,?,?,?,?,?,?,?,?,?)').run(reviewId,id,actor.id,input.decision,input.reason,target?.id??null,input.contentId??(linked?.id as string|undefined)??null,item.updated_at,time,JSON.stringify(details),now());
  if(revisionApproval)db().prepare('INSERT INTO source_revision_approvals VALUES(?,?,?,?,?,?,?,?)').run(randomUUID(),revisionApproval.revisionId,revisionApproval.contentId,revisionApproval.version,revisionApproval.fingerprint,reviewId,actor.id,now());
  audit(actor.id,`source.review.${input.decision}`,'source_item',id,details.before,details.after);
  const response=getSourceReview(actor,id);db().prepare('INSERT INTO source_review_receipts VALUES(?,?,?,?)').run(id,input.idempotencyKey,payloadHash,JSON.stringify(response));return response;
 });
}

