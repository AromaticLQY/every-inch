'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw, FileDiff } from 'lucide-react';
import { accountApi, accountError, AccountApiError } from './account-api';
import type { getSourceHealth, getSourceRevisions } from '../server/source-freshness';
import { SourceRevisionEditor, type SourceRevisionEditorProps } from './source-revision-editor';
import './source-health-operations.css';

type Health=ReturnType<typeof getSourceHealth>;
type Revisions=ReturnType<typeof getSourceRevisions>;
type Revision=Revisions['items'][number];
const stamp=(date:string|null)=>date?new Date(date).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false}):'尚无记录';
const healthLabels={unknown:'待检查',changed:'发现变化',unchanged:'原文未变',failed:'检查失败'};
const revisionLabels={pending:'待核对',acknowledged:'已查看',dismissed:'已忽略'};

function RevisionReview({revision,readOnly,onSaved,tasks,products,onOpenContent,onDirtyChange}:{revision:Revision;onSaved:()=>void}&Omit<SourceRevisionEditorProps,'revisionId'>){
 const [reason,setReason]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[conflict,setConflict]=useState(false),[version,setVersion]=useState(revision.version),[latestStatus,setLatestStatus]=useState<Revision|null>(null);
 const statusRequest=useRef<AbortController|null>(null);
 const reasonKey=`review:${revision.id}`;
 useEffect(()=>()=>statusRequest.current?.abort(),[]);
 function changeReason(value:string){onDirtyChange?.(reasonKey,Boolean(value));setReason(value);}
 async function readLatestStatus(){
  statusRequest.current?.abort();const controller=new AbortController();statusRequest.current=controller;setBusy(true);setError('');
  try{const result=await accountApi<{revision:Revision}>(`/api/admin/source-revisions/${encodeURIComponent(revision.id)}/draft`,{signal:controller.signal});if(!controller.signal.aborted)setLatestStatus(result.revision);}
  catch(e){if(!controller.signal.aborted)setError(accountError(e));}
  finally{if(statusRequest.current===controller)setBusy(false);}
 }
 async function review(decision:'acknowledge'|'dismiss'){
  setBusy(true);setError('');
  try{const result=await accountApi<Revision>(`/api/admin/source-revisions/${encodeURIComponent(revision.id)}`,{method:'PATCH',body:JSON.stringify({decision,reason,expectedVersion:version})});setVersion(result.version);setReason('');onDirtyChange?.(reasonKey,false);setLatestStatus(null);onSaved();}
  catch(e){setError(accountError(e));if(e instanceof AccountApiError&&e.status===409){setConflict(true);setLatestStatus(null);}}
  finally{setBusy(false);}
 }
 return <details className="source-revision">
  <summary><FileDiff size={18}/><span>原文修订 <time dateTime={revision.capturedAt}>{stamp(revision.capturedAt)}</time></span><span className="badge">{revisionLabels[revision.status]}</span></summary>
  <div className="source-revision-body">
   <a href={revision.canonicalUrl} target="_blank" rel="noopener noreferrer" className="text-link">打开原始来源</a>
   <div className="source-diff"><section><h4>已保存原文</h4><pre tabIndex={0} aria-label="已保存的原文">{revision.previousText}</pre></section><section><h4>本次抓取的原文</h4><pre tabIndex={0} aria-label="本次修订原文">{revision.originalText}</pre></section></div>
   <SourceRevisionEditor revisionId={revision.id} readOnly={readOnly} tasks={tasks} products={products} onSaved={onSaved} onOpenContent={onOpenContent} onDirtyChange={onDirtyChange}/>
   <details className="source-revision-status"><summary>只记录核对结果，不创建草稿</summary><label className="field">核对说明<textarea value={reason} onChange={e=>changeReason(e.target.value)} minLength={5} maxLength={2000} rows={2} disabled={readOnly||busy} placeholder="记录这次变化是否影响现有用法，至少 5 字"/></label>{error&&<p role="alert" className="notice error">{error}</p>}{conflict&&<div className="notice warning"><p>核对状态已变更，说明仍保留。先读取这条修订的最新状态，再确认是否继续。</p><button type="button" className="button secondary" disabled={busy} onClick={()=>void readLatestStatus()}>读取最新核对状态</button>{latestStatus&&<><p>版本 {latestStatus.version} · {revisionLabels[latestStatus.status]} · {latestStatus.reason||'尚无处理说明'}</p><button type="button" className="button secondary" disabled={busy} onClick={()=>{setVersion(latestStatus.version);setConflict(false);setError('');}}>已核对，使用版本 {latestStatus.version}</button></>}</div>}<div className="source-actions"><button className="button secondary" disabled={busy||readOnly||conflict||reason.trim().length<5} onClick={()=>void review('acknowledge')}>标记已查看</button><button className="button ghost" disabled={busy||readOnly||conflict||reason.trim().length<5} onClick={()=>void review('dismiss')}>记录为无需跟进</button>{reason&&<button type="button" className="button ghost" disabled={busy} onClick={()=>{if(window.confirm('放弃这条尚未保存的核对说明？'))changeReason('');}}>放弃未保存说明</button>}<small>只保存处理依据</small></div></details>
  </div>
 </details>;
}

export function SourceHealthOperations({readOnly=false,tasks,products,onOpenContent,onDirtyChange}:{readOnly?:boolean}&Pick<SourceRevisionEditorProps,'tasks'|'products'|'onOpenContent'|'onDirtyChange'>){
 const [health,setHealth]=useState<Health|null>(null),[revisions,setRevisions]=useState<Revisions|null>(null),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[offset,setOffset]=useState(0);
 const request=useRef<AbortController|null>(null);
 const dirtyEntries=useRef(new Set<string>());
 const [deferredRefresh,setDeferredRefresh]=useState(false),[hasPendingEdits,setHasPendingEdits]=useState(false);
 const trackDirty=useCallback((id:string,dirty:boolean)=>{if(dirty)dirtyEntries.current.add(id);else dirtyEntries.current.delete(id);setHasPendingEdits(dirtyEntries.current.size>0);onDirtyChange?.(id,dirty);},[onDirtyChange]);
 const load=useCallback(()=>{
  request.current?.abort();const controller=new AbortController();request.current=controller;
  return Promise.all([accountApi<Health>('/api/admin/source-health',{signal:controller.signal}),accountApi<Revisions>(`/api/admin/source-revisions?limit=20&offset=${offset}`,{signal:controller.signal})]).then(([next,items])=>{if(!controller.signal.aborted){setHealth(next);if(dirtyEntries.current.size){setDeferredRefresh(true);}else{setRevisions(items);setDeferredRefresh(false);}}}).catch(e=>{if(!controller.signal.aborted)setError(accountError(e));}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
 },[offset]);
 function reload(){setLoading(true);setError('');void load();}
 useEffect(()=>{void load();return()=>request.current?.abort();},[load]);
 async function refreshSources(){setBusy(true);setNotice('');setError('');try{const result=await accountApi<{enqueued:number;note:string}>('/api/admin/source-health/refresh',{method:'POST',body:JSON.stringify({limit:5})});setNotice(`已加入 ${result.enqueued} 个检查任务。${result.note}`);await load();}catch(e){setError(accountError(e));}finally{setBusy(false);}}
 function page(next:number){if(window.confirm('切换分页会关闭当前修订对照和未保存的修订草稿；如有修改，请先保存或复制。继续吗？')){request.current?.abort();for(const revision of revisions?.items??[]){trackDirty(revision.id,false);trackDirty(`review:${revision.id}`,false);}setRevisions(null);setDeferredRefresh(false);setLoading(true);setError('');setOffset(next);}}
 return <section className="source-health"><header className="panel source-health-heading"><div><span className="eyebrow">来源维护</span><h2>检查变化，保留上次有效资料</h2><p>正常来源每天最多批量检查一次；失败来源按退避时间重试。每次最多加入 5 个任务。</p></div><div className="source-actions"><button className="button" disabled={readOnly||busy||loading} onClick={()=>void refreshSources()}>{busy?'正在加入队列…':'检查到期来源'}</button><button className="button secondary" disabled={loading||busy} onClick={reload}><RefreshCw size={16}/>{loading?'读取中…':'刷新状态'}</button></div></header>{readOnly&&<p className="notice">当前是只读预览，来源检查和修订写入不可用。</p>}{error&&<p role="alert" className="notice error">{error}</p>}{notice&&<p role="status" className="notice">{notice}</p>}{!health&&loading&&<p role="status" className="panel">正在读取来源健康状态…</p>}{health&&<><div className="table-wrap"><table className="data-table"><thead><tr><th scope="col">来源</th><th scope="col">检查状态</th><th scope="col">最近成功检查 · 北京时间</th><th scope="col">下一步</th></tr></thead><tbody>{health.items.map(item=><tr key={`${item.sourceId}:${item.requestedUrl}`}><td><strong>{item.name}</strong><a className="source-health-url" href={item.requestedUrl} target="_blank" rel="noopener noreferrer">原文链接</a></td><td><span className="badge">{healthLabels[item.status]}</span>{item.consecutiveFailures>0&&<small>连续失败 {item.consecutiveFailures} 次</small>}</td><td>{stamp(item.lastSuccessAt)}</td><td>{!item.autoAllowed?'人工维护':item.nextCheckAt?`等待至 ${stamp(item.nextCheckAt)}`:item.pendingRevisions?`${item.pendingRevisions} 条修订待核对`:'按更新计划检查'}</td></tr>)}</tbody></table></div><section className="panel"><div className="section-head"><h3>原文变化对照</h3><span className="badge">{health.pendingRevisionCount} 条待核对</span></div><p className="muted">原始材料独立保留，已审核内容不会被采集任务覆盖。</p>{deferredRefresh&&<div className="notice warning" role="status"><p>有未保存的草稿或核对说明，已保留当前修订列表；来源健康状态已刷新。请先保存或放弃修改，再更新修订列表。</p><button type="button" className="button secondary" disabled={hasPendingEdits||loading||busy} onClick={reload}>更新修订列表</button></div>}{revisions?.items.length?revisions.items.map(revision=><RevisionReview key={revision.id} revision={revision} readOnly={readOnly} onSaved={reload} tasks={tasks} products={products} onOpenContent={onOpenContent} onDirtyChange={trackDirty}/>):<p className="account-empty" role={loading?"status":undefined}>{loading?"正在读取修订列表…":"尚未记录原文修订。"}</p>}{revisions&&revisions.total>20&&<div className="source-actions"><button className="button secondary" disabled={!offset||loading} onClick={()=>page(Math.max(0,offset-20))}>上一页</button><span>{offset+1}–{Math.min(offset+20,revisions.total)} / {revisions.total}</span><button className="button secondary" disabled={offset+20>=revisions.total||loading} onClick={()=>page(offset+20)}>下一页</button></div>}</section></>}</section>;
}
