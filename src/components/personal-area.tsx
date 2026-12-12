"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Bookmark, Check, Clock3, Download, FileCheck2, LogOut, Plus, Trash2 } from "lucide-react";
import type { Method, Trial } from "@/lib/domain";
import { AccountApiError, accountApi, accountError, downloadJson, type SessionInfo } from "./account-api";
import { LatestRequest } from "./latest-request";
import "./personal-area.css";

const SAVED_KEY = "raspberry:saved:v1";
const TRIALS_KEY = "raspberry:trials:v1";
type Saved = { id: string; version: number };
type CloudSaved = { methodId: string; methodVersion: number; method: Method; createdAt: string };
type PersonalTrial = Trial & { methodSnapshot?: Method };
const STATUS: Record<Trial["status"], string> = { planned: "待尝试", in_progress: "进行中", completed: "已完成", unsuccessful: "未成功" };

function localRead<T>(key: string, check: (value: unknown) => value is T): T[] {
  const value: unknown = JSON.parse(localStorage.getItem(key) || "[]");
  if (!Array.isArray(value)) throw new Error("本地记录格式异常。请先导出已有记录，再恢复备份。");
  if (!value.every(check)) throw new Error("本地记录包含不兼容内容，原数据未修改。请先导出备份后再检查。");
  return value;
}
function isSaved(value: unknown): value is Saved { return !!value && typeof value === "object" && typeof (value as Saved).id === "string" && Number.isInteger((value as Saved).version) && (value as Saved).version > 0; }
function isTrial(value: unknown): value is PersonalTrial { return !!value && typeof value === "object" && typeof (value as Trial).id === "string" && typeof (value as Trial).methodId === "string" && typeof (value as Trial).status === "string" && Object.hasOwn(STATUS, (value as Trial).status); }
function writeLocal(key: string, value: unknown) { localStorage.setItem(key, JSON.stringify(value)); window.dispatchEvent(new Event("raspberry:changed")); }
function dateLabel(value: string) { const date = new Date(value); return Number.isNaN(date.valueOf()) ? "日期待核对" : date.toLocaleDateString("zh-CN"); }
function editableTrial(record: PersonalTrial) { return JSON.stringify({ status: record.status, conditions: record.conditions, minutes: record.minutes, result: record.result, steps: Object.entries(record.steps).sort(([a], [b]) => a.localeCompare(b)) }); }

export function PersonalArea({ methods, initialMethod, initialVersion, tab }: { methods: Method[]; initialMethod?: string; initialVersion?: number; tab: "trials" | "saved" }) {
  const [session, setSession] = useState<SessionInfo>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saved, setSaved] = useState<Saved[]>([]);
  const [cloudSaved, setCloudSaved] = useState<CloudSaved[]>([]);
  const [trials, setTrials] = useState<PersonalTrial[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [filter, setFilter] = useState("all");
  const [methodId, setMethodId] = useState(() => methods.find(method => method.slug === initialMethod || method.id === initialMethod)?.id ?? (initialMethod ? "" : methods[0]?.id) ?? "");
  const [targetVersion, setTargetVersion] = useState<number | null>(initialVersion && Number.isInteger(initialVersion) && initialVersion > 0 ? initialVersion : null);
  const [creating, setCreating] = useState(Boolean(initialMethod));
  const [conditions, setConditions] = useState("");
  const [busy, setBusy] = useState(false);
  const [authExpired, setAuthExpired] = useState(false);
  const [draft, setDraft] = useState<PersonalTrial>();
  const [draftBasis, setDraftBasis] = useState("");
  const reads = useRef(new LatestRequest());
  const createReceipt = useRef<{ signature: string; key: string } | undefined>(undefined);
  const cloud = Boolean(session?.user && !session.readOnly);
  const dirty = Boolean(draft && editableTrial(draft) !== draftBasis);
  const handleFailure = useCallback((failure: unknown) => { setError(accountError(failure)); if (failure instanceof AccountApiError && [401, 403].includes(failure.status)) setAuthExpired(true); }, []);

  const reload = useCallback(async (info: SessionInfo) => {
    if (info.user && !info.readOnly) {
      await reads.current.run(signal => Promise.all([accountApi<CloudSaved[]>("/api/me/saved", { signal }), accountApi<Trial[]>("/api/me/trials", { signal })]), ([items, records]) => {
        setCloudSaved(items); setSaved(items.map(item => ({ id: item.methodId, version: item.methodVersion }))); setTrials(records);
      });
    } else {
      reads.current.cancel();
      setSaved(localRead(SAVED_KEY, isSaved)); setTrials(localRead(TRIALS_KEY, isTrial)); setCloudSaved([]);
    }
  }, []);
  useEffect(() => {
    let active = true;
    const controller = new AbortController(), pendingReads = reads.current;
    accountApi<SessionInfo>("/api/auth/session", { signal: controller.signal }).then(async info => { if (!active) return; setSession(info); await reload(info); }).catch(failure => { if (active) handleFailure(failure); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; controller.abort(); pendingReads.cancel(); };
  }, [handleFailure, reload]);
  useEffect(() => {
    const changed = () => { if (session && !busy) void reload(session).catch(handleFailure); };
    const storageChanged = (event: StorageEvent) => { if (event.key === null || event.key === SAVED_KEY || event.key === TRIALS_KEY) changed(); };
    window.addEventListener("raspberry:changed", changed); window.addEventListener("storage", storageChanged);
    return () => { window.removeEventListener("raspberry:changed", changed); window.removeEventListener("storage", storageChanged); };
  }, [busy, handleFailure, reload, session]);
  useEffect(() => {
    if (!dirty && !(creating && conditions.trim())) return;
    const guard = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    const followLink = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
      const anchor = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!anchor || anchor.hasAttribute("download") || (anchor.target && anchor.target !== "_self")) return;
      const next = new URL(anchor.href, window.location.href);
      if (next.pathname === window.location.pathname && next.search === window.location.search && next.origin === window.location.origin) return;
      if (!window.confirm("还有未保存的试用内容。离开页面会丢弃这些修改，确定继续吗？")) { event.preventDefault(); event.stopImmediatePropagation(); }
    };
    window.addEventListener("beforeunload", guard);
    document.addEventListener("click", followLink, true);
    return () => { window.removeEventListener("beforeunload", guard); document.removeEventListener("click", followLink, true); };
  }, [conditions, creating, dirty]);
  function discardDraft() { return !dirty || window.confirm("这条试用有未保存的修改。离开当前记录会丢弃这些修改，确定继续吗？"); }
  async function retryRead() {
    setError("");
    try {
      const info = await accountApi<SessionInfo>("/api/auth/session");
      if (session?.user && info.user?.id !== session.user.id) { setAuthExpired(true); throw new Error("当前账号已变化，未保存内容仍保留。请先复制编辑内容，再刷新页面进入新的账号。"); }
      setSession(info); setAuthExpired(false); await reload(info);
    } catch (failure) { handleFailure(failure); }
  }

  async function createTrial() {
    let method = methods.find(item => item.id === methodId);
    if (!method || !session || busy || authExpired) return;
    setBusy(true); setError("");
    try {
      const requestedVersion = targetVersion ?? method.version;
      if (requestedVersion !== method.version) method = await accountApi<Method>(`/api/methods/${encodeURIComponent(methodId)}?version=${requestedVersion}`);
      let record: PersonalTrial;
      if (cloud) {
        const body = JSON.stringify({ methodId, methodVersion: requestedVersion, conditions });
        if (createReceipt.current?.signature !== body) createReceipt.current = { signature: body, key: crypto.randomUUID() };
        record = await accountApi<Trial>("/api/me/trials", { method: "POST", body, headers: { "Idempotency-Key": createReceipt.current.key } });
      }
      else {
        const now = new Date().toISOString();
        record = { id: crypto.randomUUID(), ownerId: "local", methodId, methodVersion: method.version, title: method.title, status: "planned", conditions, minutes: null, result: "", steps: {}, createdAt: now, updatedAt: now, methodSnapshot: method };
        writeLocal(TRIALS_KEY, [record, ...localRead(TRIALS_KEY, isTrial)]);
      }
      await reload(session); createReceipt.current = undefined; setSelectedId(record.id); setDraft(record); setDraftBasis(editableTrial(record)); setCreating(false); setConditions(""); setNotice("试用记录已创建。完成状态由你亲自确认。");
    } catch (failure) { handleFailure(failure); }
    finally { setBusy(false); }
  }
  async function saveTrial() {
    if (!draft || !session || busy || authExpired) return;
    if (draft.minutes !== null && (!Number.isFinite(draft.minutes) || draft.minutes < 0)) { setError("实际用时请填写非负分钟数，未知可留空。"); return; }
    setBusy(true); setError("");
    try {
      const next = { ...draft, updatedAt: new Date().toISOString() };
      if (cloud) {
        const record = await accountApi<Trial>(`/api/me/trials/${encodeURIComponent(draft.id)}`, { method: "PATCH", body: JSON.stringify({ status: draft.status, conditions: draft.conditions, minutes: draft.minutes, result: draft.result, steps: draft.steps, expectedUpdatedAt: draft.updatedAt }) });
        setDraft({ ...record, methodSnapshot: draft.methodSnapshot });
        setDraftBasis(editableTrial(record));
      } else {
        const latest = localRead(TRIALS_KEY, isTrial), current = latest.find(item => item.id === draft.id);
        if (!current || current.updatedAt !== draft.updatedAt) throw new Error("这条本地记录已在其他页面更新或删除，当前输入仍保留。请先复制修改，再重新读取记录核对。");
        writeLocal(TRIALS_KEY, latest.map(item => item.id === next.id ? next : item)); setDraft(next); setDraftBasis(editableTrial(next));
      }
      await reload(session); setNotice("已保存这次的试用记录。");
    } catch (failure) { handleFailure(failure); }
    finally { setBusy(false); }
  }
  async function deleteTrial(record: Trial) {
    if (!session || busy || authExpired || !window.confirm(`删除「${record.title}」的这条试用记录？此操作不能撤销，建议先导出。`)) return;
    setBusy(true); setError("");
    try {
      if (cloud) await accountApi(`/api/me/trials/${encodeURIComponent(record.id)}`, { method: "DELETE" });
      else writeLocal(TRIALS_KEY, localRead(TRIALS_KEY, isTrial).filter(item => item.id !== record.id));
      await reload(session); setSelectedId(""); setDraft(undefined); setNotice("记录已删除。");
    } catch (failure) { handleFailure(failure); } finally { setBusy(false); }
  }
  async function removeSaved(id: string) {
    if (!session || busy || authExpired) return;
    setBusy(true); setError("");
    try {
      if (cloud) await accountApi("/api/me/saved", { method: "DELETE", body: JSON.stringify({ methodId: id }) });
      else writeLocal(SAVED_KEY, localRead(SAVED_KEY, isSaved).filter(item => item.id !== id));
      await reload(session); setNotice("已取消收藏。已有试用记录仍保留。");
    } catch (failure) { handleFailure(failure); } finally { setBusy(false); }
  }
  async function exportData() {
    setError("");
    try { downloadJson("raspberry-personal-records.json", cloud ? await accountApi("/api/me/export") : { mode: "local", exportedAt: new Date().toISOString(), saved, trials, raw: { saved: localStorage.getItem(SAVED_KEY), trials: localStorage.getItem(TRIALS_KEY) } }); }
    catch (failure) { handleFailure(failure); }
  }
  async function logout() { if (!discardDraft()) return; try { await accountApi("/api/auth/logout", { method: "POST", body: "{}" }); window.location.reload(); } catch (failure) { setError(accountError(failure)); } }
  async function clearPersonalData() {
    if (!session || busy || authExpired || !window.confirm(cloud ? "删除此账号的全部收藏和试用记录？无法撤销，请先导出备份。" : "清除本浏览器里的全部收藏和试用记录？无法撤销，请先导出备份。")) return;
    setBusy(true); setError("");
    try { if (cloud) await accountApi("/api/me/data", { method: "DELETE", body: "{}" }); else { localStorage.removeItem(SAVED_KEY); localStorage.removeItem(TRIALS_KEY); window.dispatchEvent(new Event("raspberry:changed")); } await reload(session); setDraft(undefined); setSelectedId(""); setNotice("收藏和试用记录已删除。"); }
    catch (failure) { handleFailure(failure); } finally { setBusy(false); }
  }
  const visible = trials.filter(item => filter === "all" || item.status === filter);
  function openTrial(record: PersonalTrial) {
    if ((record.id === selectedId && !dirty && record.updatedAt === draft?.updatedAt) || busy || !discardDraft()) return;
    setSelectedId(record.id); setDraft(record); setDraftBasis(editableTrial(record)); setCreating(false); setError("");
    const current = methods.find(method => method.id === record.methodId);
    if (!record.methodSnapshot && current?.version !== record.methodVersion) {
      void accountApi<Method>(`/api/methods/${encodeURIComponent(record.methodId)}?version=${record.methodVersion}`).then(snapshot => setDraft(previous => previous?.id === record.id ? { ...previous, methodSnapshot: snapshot } : previous)).catch(failure => setError(accountError(failure)));
    }
  }
  const selectedMethod = draft?.methodSnapshot ?? methods.find(method => method.id === draft?.methodId && method.version === draft.methodVersion);

  return <div className="container account-page">
    <header className="account-heading"><div><p className="eyebrow">自己的尝试，自己留底</p><h1>{tab === "saved" ? "我的收藏" : "我的试用"}</h1></div><div className="account-actions"><button className="button secondary" onClick={() => void exportData()} disabled={loading}><Download size={16} />导出记录</button>{session?.user ? <button className="button ghost" onClick={() => void logout()}><LogOut size={16} />退出</button> : <Link className="button ghost" href={`/login?next=${encodeURIComponent(`/me/${tab}`)}`}>登录</Link>}</div></header>
    <nav className="tabs account-tabs" aria-label="个人记录"><Link aria-current={tab === "trials" ? "page" : undefined} href="/me/trials"><FileCheck2 size={17} />试用记录</Link><Link aria-current={tab === "saved" ? "page" : undefined} href="/me/saved"><Bookmark size={17} />收藏的方法</Link></nav>
    <div className="account-storage"><span className="badge neutral">{!session ? "保存位置待确认" : cloud ? "账号保存" : "本浏览器临时保存"}</span><span>{!session ? "账号状态确认前不会把记录改存到其他位置。" : cloud ? `${session?.user?.name} · 记录仅你可见，不进入公开评测。` : "不会发送给模型；清理浏览器会丢失，请定期导出。登录不会自动上传本地记录。"}</span></div>
    {authExpired && <div className="notice warning" role="status">登录状态已失效，编辑内容仍保留。请先复制未保存内容，再重新登录；不会自动改存到本地。<Link className="text-link" href={`/login?next=${encodeURIComponent(`/me/${tab}`)}`}>重新登录</Link></div>}{error && <div className="notice error" role="alert" id="account-error">{error}<button onClick={() => void retryRead()}>重试</button></div>}
    {notice && <p className="notice" role="status">{notice}</p>}
    {loading ? <section className="panel account-loading" role="status">正在读取你的记录…</section> : tab === "saved" ? saved.length ? <div className="account-saved-grid">{saved.map(item => {
      const method = cloudSaved.find(record => record.methodId === item.id)?.method ?? methods.find(record => record.id === item.id);
      return <article className="panel account-saved-card" key={item.id}><div><span className="badge neutral">收藏版本 v{item.version}</span><button aria-label={`取消收藏：${method?.title ?? item.id}`} className="account-icon" onClick={() => void removeSaved(item.id)} disabled={busy || authExpired}><Bookmark size={18} fill="currentColor" /></button></div><h2>{method ? <Link href={`/methods/${method.slug}?version=${item.version}`}>{method.title}</Link> : "这条方法暂时不可用"}</h2><p>{method?.output ?? "原记录仍保留，可导出备份。"}</p>{method && method.version !== item.version && <p className="account-fine">当前方法已更新至 v{method.version}，试用前请核对变化。</p>}{method && <Link className="text-link" href={`/me/trials?method=${method.slug}&version=${item.version}`}>记一次试用<ArrowRight size={16} /></Link>}</article>;
    })}</div> : <section className="panel account-empty"><Bookmark size={30} /><h2>把想试的方法先留下</h2><p>方法详情里的收藏按钮，会把当前版本留在这里。</p><Link className="button" href="/methods">去找方法<ArrowRight size={16} /></Link></section> : <>
      <div className="account-toolbar"><label className="account-filter">状态<select value={filter} onChange={event => setFilter(event.target.value)}><option value="all">全部记录</option>{Object.entries(STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><button className="button" disabled={busy || !session || authExpired} onClick={() => { if (!discardDraft()) return; setCreating(!creating); setSelectedId(""); setDraft(undefined); }}><Plus size={17} />新建试用</button></div>
      {creating && <section className="panel account-create" aria-describedby={error ? "account-error" : undefined}><h2>这次尝试哪种方法？</h2>{initialMethod && !methodId && <p className="notice warning" role="status">原链接中的方法暂不可用，没有自动改成其他方法。请重新选择。</p>}<label className="field">选择方法<select disabled={busy} value={methodId} onChange={event => { setMethodId(event.target.value); setTargetVersion(null); }}><option value="" disabled>请选择方法</option>{methods.map(method => <option key={method.id} value={method.id}>{method.title} · v{method.version}</option>)}</select></label>{targetVersion && <p className="account-fine">本次保留方法版本 v{targetVersion}，不会自动替换为新版。</p>}<label className="field">我的条件 <span className="muted">选填</span><textarea disabled={busy} rows={2} maxLength={3000} value={conditions} onChange={event => setConditions(event.target.value)} placeholder="例如：中文材料、免费套餐，先用一份小样" /></label><div className="account-actions"><button className="button" disabled={busy || authExpired || !session || !methodId} onClick={() => void createTrial()}>{busy ? "正在保存…" : "创建记录"}</button><button className="button ghost" disabled={busy} onClick={() => setCreating(false)}>取消</button></div></section>}
      {!visible.length && !creating ? <section className="panel account-empty"><FileCheck2 size={30} /><h2>{trials.length ? "这个状态下还没有记录" : "留下一次真实尝试"}</h2><p>{trials.length ? "可以切回全部记录，已有内容不会丢失。" : "选一个方法，记录用了什么条件、哪里成功、哪里卡住。"}</p><Link className="button secondary" href="/methods">按任务找方法<ArrowRight size={16} /></Link></section> : <div className="account-trials-layout"><div className="account-trial-list">{visible.map(record => <button key={record.id} className={`panel account-trial-card${selectedId === record.id ? " is-selected" : ""}`} aria-pressed={selectedId === record.id} onClick={() => openTrial(record)}><span className={`badge ${record.status === "completed" ? "good" : record.status === "unsuccessful" ? "warn" : "neutral"}`}>{STATUS[record.status]}</span><strong>{record.title}</strong><span>方法 v{record.methodVersion} · {dateLabel(record.updatedAt)}</span></button>)}</div>{draft && selectedId ? <section className="panel account-trial-editor" aria-describedby={error ? "account-error" : undefined}><div className="section-head"><h2>{draft.title}</h2><button className="account-icon" aria-label="删除这条试用记录" onClick={() => void deleteTrial(draft)} disabled={busy || authExpired}><Trash2 size={18} /></button></div><p className="account-fine">方法 v{draft.methodVersion} · {cloud ? "账号私有记录" : "本浏览器私有记录"}</p><fieldset className="account-editor-body" disabled={busy || authExpired}><legend className="sr-only">编辑本次试用</legend><div className="account-editor-fields"><label className="field">当前状态<select value={draft.status} onChange={event => setDraft({ ...draft, status: event.target.value as Trial["status"] })}>{Object.entries(STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label className="field">实际用时（分钟）<input type="number" min="0" max="100000" step="0.1" value={draft.minutes ?? ""} onChange={event => setDraft({ ...draft, minutes: event.target.value === "" ? null : Number(event.target.value) })} placeholder="未计时可留空" /></label></div><label className="field">这次的条件<textarea rows={2} maxLength={3000} value={draft.conditions} onChange={event => setDraft({ ...draft, conditions: event.target.value })} /></label>{selectedMethod && <fieldset className="account-step-checks"><legend>我完成的步骤</legend>{selectedMethod.steps.map((step, index) => <label key={step.id}><input type="checkbox" checked={Boolean(draft.steps[step.id])} onChange={event => setDraft({ ...draft, steps: { ...draft.steps, [step.id]: event.target.checked } })} /><span>{index + 1}. {step.title}</span></label>)}</fieldset>}<label className="field">结果与卡点<textarea rows={5} maxLength={10000} value={draft.result} onChange={event => setDraft({ ...draft, result: event.target.value })} placeholder="记录实际产出、人工修改和没走通的地方。不要填写密码或不必要的个人信息。" /></label></fieldset><div className="account-actions"><button className="button" disabled={busy || authExpired || !dirty} onClick={() => void saveTrial()}><Check size={16} />{busy ? "正在保存…" : dirty ? "保存修改" : "已保存"}</button>{selectedMethod && <Link className="button ghost" href={`/methods/${selectedMethod.slug}?version=${draft.methodVersion}`}>回到方法<ArrowRight size={15} /></Link>}</div><p className="account-draft-state" role="status">{dirty ? "有未保存的修改" : "当前记录已保存"}</p><p className="account-fine"><Clock3 size={13} />查看样例、勾选步骤不会自动把记录改为“已完成”。</p></section> : <section className="panel account-editor-placeholder"><FileCheck2 size={26} /><p>选择一条记录，继续填写这次的结果。</p></section>}</div>}
    </>}
    {!loading && <details className="account-data-controls"><summary>数据保留与删除</summary><p>试用记录和收藏会保留到你主动删除。公开方法更新不会自动改写你已经保存的方法版本；个人记录不会自动进入公开评测。</p><div className="account-actions"><button className="button secondary" onClick={() => void exportData()}>先导出备份</button><button className="button ghost" disabled={busy || authExpired || !session} onClick={() => void clearPersonalData()}><Trash2 size={15} />{cloud ? "删除账号个人记录" : "清除本浏览器记录"}</button></div></details>}
  </div>;
}

