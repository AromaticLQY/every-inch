"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Bookmark, Check, Trash2 } from "lucide-react";
import type { Method, Trial } from "@/lib/domain";
import { AccountApiError, accountApi, accountError, downloadJson, type SessionInfo } from "./account-api";
import { LatestRequest } from "./latest-request";
import { StartHere, type Quick, type Starter } from "./start-here";
import { ThingLog } from "./thing-log";
import { allProgress, clearProgress, useProgress } from "./thing-store";
import "./personal-area.css";

const SAVED_KEY = "every-inch:saved:v1";
const TRIALS_KEY = "every-inch:trials:v1";
type Saved = { id: string; version: number };
type CloudSaved = { methodId: string; methodVersion: number; method: Method; createdAt: string };
type PersonalTrial = Trial & { methodSnapshot?: Method };
const STATUS: Record<Trial["status"], string> = { planned: "还没做", in_progress: "做到一半", completed: "做完了", unsuccessful: "没做成" };

function localRead<T>(key: string, check: (value: unknown) => value is T): T[] {
  const value: unknown = JSON.parse(localStorage.getItem(key) || "[]");
  if (!Array.isArray(value)) throw new Error("本地记录格式异常。请先导出已有记录，再恢复备份。");
  if (!value.every(check)) throw new Error("本地记录包含不兼容内容，原数据未修改。请先导出备份后再检查。");
  return value;
}
function isSaved(value: unknown): value is Saved { return !!value && typeof value === "object" && typeof (value as Saved).id === "string" && Number.isInteger((value as Saved).version) && (value as Saved).version > 0; }
function isTrial(value: unknown): value is PersonalTrial { return !!value && typeof value === "object" && typeof (value as Trial).id === "string" && typeof (value as Trial).methodId === "string" && typeof (value as Trial).status === "string" && Object.hasOwn(STATUS, (value as Trial).status); }
function writeLocal(key: string, value: unknown) { localStorage.setItem(key, JSON.stringify(value)); window.dispatchEvent(new Event("every-inch:changed")); }
function dateLabel(value: string) { const date = new Date(value); return Number.isNaN(date.valueOf()) ? "日期待核对" : date.toLocaleDateString("zh-CN"); }
function editableTrial(record: PersonalTrial) { return JSON.stringify({ status: record.status, conditions: record.conditions, minutes: record.minutes, result: record.result, steps: Object.entries(record.steps).sort(([a], [b]) => a.localeCompare(b)) }); }

export function PersonalArea({ methods, starters, quick = [], initialMethod, initialVersion, tab }: { methods: Method[]; /** 一条记录都没有的时候，摊开给人挑的几件事。 */ starters: Starter[]; /** 收藏是空的时候，先摆几篇做得最快的。 */ quick?: Quick[]; initialMethod?: string; initialVersion?: number; tab: "trials" | "saved" }) {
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
  const cloud = Boolean(session?.user && !session.readOnly), going = useProgress().length > 0;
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
    window.addEventListener("every-inch:changed", changed); window.addEventListener("storage", storageChanged);
    return () => { window.removeEventListener("every-inch:changed", changed); window.removeEventListener("storage", storageChanged); };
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
      await reload(session); createReceipt.current = undefined; setSelectedId(record.id); setDraft(record); setDraftBasis(editableTrial(record)); setCreating(false); setConditions(""); setNotice("记下了，接着填结果。");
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
    try { downloadJson("every-inch-personal-records.json", cloud ? await accountApi("/api/me/export") : { mode: "local", exportedAt: new Date().toISOString(), saved, trials, things: allProgress(), raw: { saved: localStorage.getItem(SAVED_KEY), trials: localStorage.getItem(TRIALS_KEY) } }); }
    catch (failure) { handleFailure(failure); }
  }
  async function logout() { if (!discardDraft()) return; try { await accountApi("/api/auth/logout", { method: "POST", body: "{}" }); window.location.reload(); } catch (failure) { setError(accountError(failure)); } }
  async function clearPersonalData() {
    if (!session || busy || authExpired || !window.confirm(cloud ? "删除此账号的全部收藏和试用记录？无法撤销，请先导出备份。" : "清除本浏览器里的全部收藏、试用记录和做到哪一步？无法撤销，请先导出备份。")) return;
    setBusy(true); setError("");
    try { if (cloud) await accountApi("/api/me/data", { method: "DELETE", body: "{}" }); else { localStorage.removeItem(SAVED_KEY); localStorage.removeItem(TRIALS_KEY); clearProgress(); window.dispatchEvent(new Event("every-inch:changed")); } await reload(session); setDraft(undefined); setSelectedId(""); setNotice("收藏和试用记录已删除。"); }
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
    <header className="account-heading"><div><h1>{tab === "saved" ? "我的收藏" : "我的记录"}</h1></div><div className="account-actions"><button className="button secondary" onClick={() => void exportData()} disabled={loading}>导出</button>{session?.user ? <button className="button ghost" onClick={() => void logout()}>退出</button> : session && !session.readOnly && <Link className="button ghost" href={`/login?next=${encodeURIComponent(`/me/${tab}`)}`}>登录</Link>}</div></header>
    <nav className="tabs account-tabs" aria-label="个人记录"><Link aria-current={tab === "trials" ? "page" : undefined} href="/me/trials">试用记录</Link><Link aria-current={tab === "saved" ? "page" : undefined} href="/me/saved">收藏的方法</Link></nav>
    <div className="account-storage"><span className="badge neutral">{!session ? "正在确认账号" : cloud ? "存在账号里" : "存在这个浏览器里"}</span><span>{!session ? "确认之前不会挪动你的记录。" : cloud ? `${session?.user?.name}，只有你看得到。` : "清理浏览器会丢，记得导出。"}</span></div>
    {authExpired && <div className="notice warning" role="status">登录过期了。没保存的内容还在，先复制出来再重新登录。<Link className="text-link" href={`/login?next=${encodeURIComponent(`/me/${tab}`)}`}>重新登录</Link></div>}{error && <div className="notice error" role="alert" id="account-error">{error}<button onClick={() => void retryRead()}>重试</button></div>}
    {notice && <p className="notice" role="status">{notice}</p>}
    {tab === "trials" && <ThingLog />}
    <noscript><p className="notice warning">浏览器关着网页脚本（JavaScript），存在里面的收藏和记录读不出来。东西都还在，打开脚本再刷新就能看到。</p></noscript>
    {loading ? <section className="panel account-loading" role="status">正在打开…</section> : tab === "saved" ? saved.length ? <div className="account-saved-grid">{saved.map(item => {
      const method = cloudSaved.find(record => record.methodId === item.id)?.method ?? methods.find(record => record.id === item.id);
      return <article className="panel account-saved-card" key={item.id}><div><span className="badge neutral">第 {item.version} 版</span><button aria-label={`取消收藏：${method?.title ?? item.id}`} className="account-icon" onClick={() => void removeSaved(item.id)} disabled={busy || authExpired}><Bookmark size={18} fill="currentColor" /></button></div><h2>{method ? <Link href={`/methods/${method.slug}?version=${item.version}`}>{method.title}</Link> : "这篇方法暂时打不开"}</h2><p>{method?.output ?? "收藏还在，可以先导出。"}</p>{method && method.version !== item.version && <p className="account-fine">这篇方法后来改过，现在是第 {method.version} 版。</p>}{method && <Link className="text-link" href={`/me/trials?method=${method.slug}&version=${item.version}`}>记一次试用</Link>}</article>;
    })}</div> : <section className="start-here" aria-labelledby="start-saved"><h2 id="start-saved">还没有收藏</h2><p>做法页的标题下面有“收藏方法”，点一下就会出现在这里。下面几篇做完最快。</p><ol>{quick.map(method => <li key={method.slug}><Link href={`/methods/${method.slug}`}><b>{method.title}</b><span>{method.output}</span><small>约 {method.minutes} 分钟</small></Link></li>)}</ol><Link className="go" href="/methods">看所有方法</Link></section> : <>
      <div className="account-toolbar">{trials.length > 0 && <label className="account-filter"><span className="sr-only">按状态看</span><select value={filter} onChange={event => setFilter(event.target.value)}><option value="all">全部</option>{Object.entries(STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>}<button className={trials.length ? "button" : "button secondary"} disabled={busy || !session || authExpired} onClick={() => { if (!discardDraft()) return; setCreating(!creating); setSelectedId(""); setDraft(undefined); }}>补记一次</button></div>
      {creating && <section className="panel account-create" aria-describedby={error ? "account-error" : undefined}><h2>刚才做的是哪件？</h2>{initialMethod && !methodId && <p className="notice warning" role="status">链接里的那篇方法打不开了，请重新选一篇。</p>}<label className="field">选择方法<select disabled={busy} value={methodId} onChange={event => { setMethodId(event.target.value); setTargetVersion(null); }}><option value="" disabled>请选择方法</option>{methods.map(method => <option key={method.id} value={method.id}>{method.title} · v{method.version}</option>)}</select></label>{targetVersion && <p className="account-fine">记的是第 {targetVersion} 版。</p>}<label className="field">用了什么 <span className="muted">选填</span><textarea disabled={busy} rows={2} maxLength={3000} value={conditions} onChange={event => setConditions(event.target.value)} placeholder="比如：Kimi 免费版，一份 20 分钟的会议" /></label><div className="account-actions"><button className="button" disabled={busy || authExpired || !session || !methodId} onClick={() => void createTrial()}>{busy ? "正在保存…" : "记下来"}</button><button className="button ghost" disabled={busy} onClick={() => setCreating(false)}>取消</button></div></section>}
      {!visible.length && !creating ? trials.length ? <section className="panel account-empty"><h2>这一类还没有</h2><p>别的类别里有，切回“全部”看看。</p><button type="button" className="button" onClick={() => setFilter("all")}>看全部</button></section> : <StartHere list={starters} again={going} /> : <div className="account-trials-layout"><div className="account-trial-list">{visible.map(record => <button key={record.id} className={`panel account-trial-card${selectedId === record.id ? " is-selected" : ""}`} aria-pressed={selectedId === record.id} onClick={() => openTrial(record)}><span className={`badge ${record.status === "completed" ? "good" : record.status === "unsuccessful" ? "warn" : "neutral"}`}>{STATUS[record.status]}</span><strong>{record.title}</strong><span>{dateLabel(record.updatedAt)}{record.minutes !== null && ` · ${record.minutes} 分钟`}</span></button>)}</div>{draft && selectedId ? <section className="panel account-trial-editor" aria-describedby={error ? "account-error" : undefined}><div className="section-head"><h2>{draft.title}</h2><button className="account-icon" aria-label="删除这条试用记录" onClick={() => void deleteTrial(draft)} disabled={busy || authExpired}><Trash2 size={18} /></button></div><fieldset className="account-editor-body" disabled={busy || authExpired}><legend className="sr-only">编辑本次试用</legend><div className="account-editor-fields"><label className="field">做到哪了<select value={draft.status} onChange={event => setDraft({ ...draft, status: event.target.value as Trial["status"] })}>{Object.entries(STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label className="field">花了几分钟<input type="number" min="0" max="100000" step="0.1" value={draft.minutes ?? ""} onChange={event => setDraft({ ...draft, minutes: event.target.value === "" ? null : Number(event.target.value) })} placeholder="没计时就空着" /></label></div><label className="field">用了什么<textarea rows={2} maxLength={3000} value={draft.conditions} onChange={event => setDraft({ ...draft, conditions: event.target.value })} /></label>{selectedMethod && <fieldset className="account-step-checks"><legend>做到第几步</legend>{selectedMethod.steps.map((step, index) => <label key={step.id}><input type="checkbox" checked={Boolean(draft.steps[step.id])} onChange={event => setDraft({ ...draft, steps: { ...draft.steps, [step.id]: event.target.checked } })} /><span>{index + 1}. {step.title}</span></label>)}</fieldset>}<label className="field">结果怎么样<textarea rows={5} maxLength={10000} value={draft.result} onChange={event => setDraft({ ...draft, result: event.target.value })} placeholder="哪里好用，哪里改了，哪里没走通。别写密码和真名。" /></label></fieldset><div className="account-actions"><button className="button" disabled={busy || authExpired || !dirty} onClick={() => void saveTrial()}><Check size={16} />{busy ? "正在保存…" : dirty ? "保存修改" : "已保存"}</button>{selectedMethod && <Link className="button ghost" href={`/methods/${selectedMethod.slug}?version=${draft.methodVersion}`}>回到方法</Link>}</div><p className="account-draft-state" role="status">{dirty ? "有未保存的修改" : "已保存"}</p></section> : <section className="panel account-editor-placeholder"><p>点左边一条，接着写。</p></section>}</div>}
    </>}
    {!loading && <details className="account-data-controls"><summary>删除我的记录</summary><p>记录会一直留着，直到你自己删。不会公开，也不会拿去做评测。</p><div className="account-actions"><button className="button secondary" onClick={() => void exportData()}>先导出备份</button><button className="button ghost" disabled={busy || authExpired || !session} onClick={() => void clearPersonalData()}><Trash2 size={15} />{cloud ? "删除账号里的记录" : "清空这个浏览器里的记录"}</button></div></details>}
  </div>;
}

