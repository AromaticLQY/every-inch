'use client';

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, FilePenLine, RefreshCw } from 'lucide-react';
import type { Update } from '../lib/domain';
import type { getSourceRevisionDraft, createSourceRevisionDraft } from '../server/source-revision-drafts';
import { AccountApiError, accountApi, accountError } from './account-api';

type DraftContext = ReturnType<typeof getSourceRevisionDraft>;
type SavedDraft = ReturnType<typeof createSourceRevisionDraft>;
type Option = { id: string; label: string };
export interface SourceRevisionEditorProps {
  revisionId: string;
  readOnly: boolean;
  tasks: Option[];
  products: Option[];
  onSaved: () => void;
  onOpenContent: (sourceItemId: string) => Promise<void>;
  onDirtyChange?: (revisionId: string, dirty: boolean) => void;
}
const lines = (text: string) => text.split('\n').map(line => line.trim()).filter(Boolean);
const editable = (draft: Update) => ({
  title: draft.title, summary: draft.summary, taskIds: draft.taskIds, productIds: draft.productIds,
  changes: draft.changes, steps: draft.steps.join('\n'), limitations: draft.limitations.join('\n'),
  publishedAt: draft.publishedAt, verification: draft.verification === 'vendor_claim' ? 'vendor_claim' as const : 'unverified' as const,
});
type Fields = ReturnType<typeof editable>;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function SourceRevisionEditor({ revisionId, readOnly, tasks, products, onSaved, onOpenContent, onDirtyChange }: SourceRevisionEditorProps) {
  const [context, setContext] = useState<DraftContext>();
  const [fields, setFields] = useState<Fields>();
  const [baseline, setBaseline] = useState<Fields>();
  const [reason, setReason] = useState('');
  const [reviewed, setReviewed] = useState(false);
  const [allowOlder, setAllowOlder] = useState(false);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [conflict, setConflict] = useState(false);
  const [saved, setSaved] = useState<SavedDraft>();
  const request = useRef<AbortController | null>(null);
  const receipt = useRef<{ signature: string; key: string } | null>(null);
  const headingId = useId(), errorId = useId();
  const dirty = Boolean(fields && baseline && (!same(fields, baseline) || reason.trim()));
  const endpoint = `/api/admin/source-revisions/${encodeURIComponent(revisionId)}/draft`;

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (onDirtyChange || !dirty || saved) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, saved, onDirtyChange]);

  async function load() {
    if (dirty && !window.confirm('重新载入会替换这份尚未保存的修订草稿。请先复制需要保留的修改，继续吗？')) return;
    request.current?.abort();
    const controller = new AbortController(); request.current = controller;
    setLoading(true); setError('');
    try {
      const next = await accountApi<DraftContext>(endpoint, { signal: controller.signal });
      if (controller.signal.aborted) return;
      const value = editable(next.initialDraft);
      setContext(next); setFields(value); setBaseline(value); setReason(''); setReviewed(false); setAllowOlder(false);
      setConflict(false); setSaved(undefined); receipt.current = null; onDirtyChange?.(revisionId, false);
    } catch (failure) { if (!controller.signal.aborted) setError(accountError(failure)); }
    finally { if (request.current === controller) setLoading(false); }
  }

  function change<K extends keyof Fields>(key: K, value: Fields[K]) {
    if (!fields) return;
    const next = { ...fields, [key]: value };
    onDirtyChange?.(revisionId, !same(next, baseline) || Boolean(reason));
    setFields(next);
    setReviewed(false);
  }
  function toggle(key: 'taskIds' | 'productIds', id: string, checked: boolean) {
    if (!fields) return;
    change(key, checked ? [...fields[key], id] : fields[key].filter(value => value !== id));
  }
  async function save(event: FormEvent) {
    event.preventDefault();
    if (!context || !fields || busy || readOnly || !reviewed || conflict || saved) return;
    if (lines(fields.steps).length > 12 || lines(fields.limitations).length > 12 || [...lines(fields.steps), ...lines(fields.limitations)].some(line => line.length > 1000)) { setError('步骤和限制各最多 12 项，每项不超过 1000 字。请合并重复内容后再保存。'); return; }
    if (!/[\u3400-\u9fff]/.test(fields.title)) { setError('请填写简明的中文标题，产品名可保留原名。'); return; }
    if (!Number.isFinite(Date.parse(fields.publishedAt))) { setError('请核对条目发布时间，使用完整的 ISO 8601 格式。'); return; }
    const payload = {
      expectedVersion: context.revision.version,
      expectedSourceUpdatedAt: context.sourceItem.updatedAt,
      expectedSourceConfigUpdatedAt: context.source.updatedAt,
      expectedContentVersion: context.content?.version ?? null,
      expectedLatestRevisionId: context.latestRevisionId,
      allowOlderRevision: allowOlder,
      reason: reason.trim(),
      content: { ...fields, title: fields.title.trim(), summary: fields.summary.trim(), changes: fields.changes.trim(), steps: lines(fields.steps), limitations: lines(fields.limitations) },
    };
    const signature = JSON.stringify(payload);
    if (receipt.current?.signature !== signature) receipt.current = { signature, key: `revision-${crypto.randomUUID()}` };
    setBusy(true); setError('');
    try {
      const result = await accountApi<SavedDraft>(endpoint, { method: 'POST', body: JSON.stringify({ ...payload, idempotencyKey: receipt.current.key }) });
      setSaved(result); setReviewed(false); onDirtyChange?.(revisionId, false); onSaved();
    } catch (failure) {
      setError(accountError(failure));
      if (failure instanceof AccountApiError && failure.status === 409) setConflict(true);
    } finally { setBusy(false); }
  }
  async function continueEditing() {
    const sourceItemId = saved?.sourceItemId ?? context?.sourceItem.id;
    if (!sourceItemId || busy) return;
    setBusy(true); setError('');
    try { await onOpenContent(sourceItemId); }
    catch (failure) { setError(accountError(failure)); }
    finally { setBusy(false); }
  }

  return <section className="source-revision-editor" aria-labelledby={headingId}>
    <header className="source-revision-editor-head"><div><h4 id={headingId}>把这次变化整理成草稿</h4><p>先核对原文，再沿用内容审核流程。</p></div>
      <button type="button" className="button secondary" disabled={loading || busy || readOnly} onClick={() => void load()}>
        {context ? <RefreshCw size={16} /> : <FilePenLine size={16} />}{loading ? '读取编辑基准…' : context ? '重新载入编辑基准' : '开始整理修订'}
      </button>
    </header>
    {error && <p className="notice error" role="alert" id={errorId}>{error}</p>}
    {conflict && <p className="notice warning" role="status">原文状态、来源配置或内容已被更新，当前输入仍保留。请先复制需要保留的修改，再重新载入并核对；这次没有覆盖其他人的编辑。</p>}
    {(saved || context?.adoption) ? <div className="source-revision-saved" role="status"><div><strong>{saved ? '修订草稿已保存' : '这次修订已建立草稿'}</strong><p>前往内容审核，核对原文并采纳来源后再发布。当前公开版本仍按原发布状态保留。</p></div><button type="button" className="button" disabled={busy} onClick={() => void continueEditing()}>继续编辑与审核<ArrowRight size={16} /></button></div> : context && fields ? <form onSubmit={save} aria-describedby={error ? errorId : undefined}>
      <div className="source-revision-basis"><span>来源：{context.source.name}</span><span>当前内容：{context.content ? `版本 ${context.content.version}` : '首次建立草稿'}</span><span>修订状态版本：{context.revision.version}</span></div>
      <p className="notice">{context.content ? '表单预填现有内容，请按这次新原文重新核对。' : '请根据这次原文填写中文标题和可行动的内容。'}本次使用人工核对，不沿用旧原文的 AI 处理结果。</p>
      <fieldset disabled={readOnly || busy || loading || conflict} className="source-revision-fields"><legend className="sr-only">修订内容</legend>
        <label className="field">中文短标题 <span className="source-field-hint">4–40 字</span><input required minLength={4} maxLength={40} value={fields.title} onChange={event => change('title', event.target.value)} /></label>
        <label className="field">一句话说明变化<textarea required rows={2} maxLength={1000} value={fields.summary} onChange={event => change('summary', event.target.value)} /></label>
        <fieldset className="source-option-group"><legend>关联任务 <span>至少选择一项</span></legend><div className="source-option-grid">{tasks.map(task => <label key={task.id}><input type="checkbox" checked={fields.taskIds.includes(task.id)} onChange={event => toggle('taskIds', task.id, event.target.checked)} /><span>{task.label}</span></label>)}</div></fieldset>
        <label className="field">原文中能确认的变化<textarea required rows={3} maxLength={1000} value={fields.changes} onChange={event => change('changes', event.target.value)} /></label>
        <div className="source-editor-columns"><label className="field">用户可以怎么试 <span className="source-field-hint">每行一步，最多 12 步</span><textarea required rows={4} maxLength={10000} value={fields.steps} onChange={event => change('steps', event.target.value)} /></label><label className="field">限制与未确认部分 <span className="source-field-hint">每行一项，最多 12 项</span><textarea required rows={4} maxLength={10000} value={fields.limitations} onChange={event => change('limitations', event.target.value)} /></label></div>
        <details className="source-editor-extra"><summary>相关产品与资料属性</summary><fieldset className="source-option-group"><legend>相关产品 <span>可不选</span></legend><div className="source-option-grid">{products.map(product => <label key={product.id}><input type="checkbox" checked={fields.productIds.includes(product.id)} onChange={event => toggle('productIds', product.id, event.target.checked)} /><span>{product.label}</span></label>)}</div></fieldset><div className="source-editor-columns"><label className="field">核验状态<select value={fields.verification} onChange={event => change('verification', event.target.value as Fields['verification'])}><option value="unverified">尚未实测</option><option value="vendor_claim">厂商主张，尚未实测</option></select></label><label className="field">条目发布时间（ISO 8601）<input required value={fields.publishedAt} onChange={event => change('publishedAt', event.target.value)} /></label></div></details>
        {!context.isLatest && <label className="source-review-check notice warning"><input type="checkbox" checked={allowOlder} onChange={event => setAllowOlder(event.target.checked)} /><span>这不是最新一次抓取。已核对后续变化，仍选择依据这份原文建立草稿。</span></label>}
        <label className="field">这次修订的处理依据<textarea required minLength={5} maxLength={2000} rows={2} value={reason} onChange={event => { onDirtyChange?.(revisionId, !same(fields, baseline) || Boolean(event.target.value)); setReason(event.target.value); }} placeholder="说明哪些内容需要调整，以及判断依据，至少 5 字" /></label>
        <label className="source-review-check"><input type="checkbox" checked={reviewed} onChange={event => setReviewed(event.target.checked)} /><span>已按这次原文核对标题、变化事实、步骤与限制，旧内容不适用的部分已修正。</span></label>
        <div className="source-actions"><button type="submit" className="button" disabled={!reviewed || !fields.taskIds.length || reason.trim().length < 5 || (!context.isLatest && !allowOlder)}>{busy ? '正在保存草稿…' : '保存修订草稿'}<ArrowRight size={16} /></button><small>保存后仍需审核，不会自动发布</small></div>
      </fieldset>
    </form> : null}
  </section>;
}
