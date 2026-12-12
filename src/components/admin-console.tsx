"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { Activity, useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Check, ChevronDown, ExternalLink, FileUp, LoaderCircle, RefreshCw, ShieldCheck, X } from "lucide-react";
import type { Catalog, EvaluationRun, EvaluationSuite, Job, Source, Update } from "@/lib/domain";
import { AccountApiError, accountApi, accountError, type SessionInfo } from "./account-api";
import { LatestRequest } from "./latest-request";
import "./personal-area.css";

const CatalogOperations = dynamic(() => import("./catalog-operations").then(module => module.CatalogOperations), { loading: () => <section className="panel account-loading" role="status">正在打开模型与套餐…</section> });
const MaintenanceOperations = dynamic(() => import("./maintenance-operations").then(module => module.MaintenanceOperations), { loading: () => <section className="panel account-loading" role="status">正在打开维护与成本…</section> });
const SourceHealthOperations = dynamic(() => import("./source-health-operations").then(module => module.SourceHealthOperations), { loading: () => <section className="panel account-loading" role="status">正在读取来源更新…</section> });

type UnknownRecord = Record<string, unknown>;
interface Overview { catalog: Catalog; jobs: Job[]; runs: EvaluationRun[]; audit: UnknownRecord[]; sourceItems: UnknownRecord[]; assets: UnknownRecord[]; readOnly: boolean; contentDrafts?: (Update & { version: number; sourceItemId?: string })[]; entityDrafts?: UnknownRecord[]; entityVersions?: Record<string, number>; contentVersions?: Record<string, number>; suiteVersions?: EvaluationSuite[]; sourceMetadata?: Record<string, { updatedAt: string }>; publications?: Publications; }
type EditorialDraft = Update & { expectedVersion?: number; sourceItemId?: string };
interface CandidateRevision { id: string; originalText: string; previousText: string; capturedAt: string; contentHash: string; reviewed: boolean; }
interface CandidateReviewData { revision?: CandidateRevision | null; item: UnknownRecord; history: UnknownRecord[]; linkedContent?: { id: string; status: string; version: number; body: Update } | null; relatedItems: UnknownRecord[]; }
interface CandidateAiDraft { relevant: boolean; language: string; title: string; summary: string; taskIds: string[]; claims: { text: string; source_locator: string; kind: string }[]; action_steps: string[]; limitations: string[]; }
interface SuitePublication { suiteId: string; suiteVersion: number; protocolHash: string; materialsPublic: boolean; reason: string; actorId: string | null; version: number; updatedAt: string; }
interface Publications { suites: SuitePublication[]; runOutputs: UnknownRecord[]; }
type Area = "overview" | "sources" | "source-health" | "content" | "runs" | "protocols" | "jobs" | "entities" | "catalog" | "maintenance" | "audit";
const AREAS: [Area, string][] = [["overview", "待处理"], ["sources", "来源配置"], ["source-health", "来源更新"], ["content", "内容审核"], ["runs", "评测与复核"], ["protocols", "协议与公开权限"], ["jobs", "任务队列"], ["entities", "资料维护"], ["catalog", "模型与套餐"], ["maintenance", "维护与成本"], ["audit", "变更记录"]];
const JOB_STATUS: Record<string, string> = { queued: "已排队", running: "执行中", waiting_review: "待复核", succeeded: "已完成", partial: "部分完成", failed: "失败", cancelled: "已取消" };
const RUN_STATUS: Record<string, string> = { pending: "待复核", confirmed: "已复核", rejected: "已退回" };
const SOURCE_STATUS: Record<string, string> = { fetched: "已采集", needs_review: "待审核", approved: "已采纳", deduplicated: "已归并", rejected: "已拒绝", archived: "已撤回" };
const CONTENT_STATUS: Record<string, string> = { draft: "草稿", needs_review: "待审核", published: "已发布", rejected: "已退回", archived: "已撤回" };
function shortDate(value: unknown) { if (typeof value !== "string" || !value) return "未记录"; const date = new Date(value); return Number.isNaN(date.valueOf()) ? value : date.toLocaleString("zh-CN"); }
function asText(value: unknown) { return typeof value === "string" ? value : value == null ? "" : JSON.stringify(value); }
function json(value: unknown) { return JSON.stringify(value, null, 2); }
function csv(value: string) { return value.split(/[，,\n]/).map(item => item.trim()).filter(Boolean); }
function strings(value: unknown) { return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []; }
function uniqueKey(prefix: string) { return `${prefix}-${crypto.randomUUID()}`; }
function object(value: unknown): UnknownRecord { return value && typeof value === "object" && !Array.isArray(value) ? value as UnknownRecord : {}; }
function candidateAi(item: UnknownRecord): CandidateAiDraft | undefined {
  const draft = object(object(object(item.body).ai).draft);
  if (typeof draft.title !== "string" || typeof draft.summary !== "string") return undefined;
  return { relevant: draft.relevant === true, language: asText(draft.language), title: draft.title, summary: draft.summary, taskIds: strings(draft.taskIds), claims: Array.isArray(draft.claims) ? draft.claims.flatMap(value => { const claim = object(value); return typeof claim.text === "string" && typeof claim.source_locator === "string" ? [{ text: claim.text, source_locator: claim.source_locator, kind: asText(claim.kind) }] : []; }) : [], action_steps: strings(draft.action_steps), limitations: strings(draft.limitations) };
}
function sourceHref(item: UnknownRecord) { const raw = asText(object(item.body).requestedUrl) || asText(item.canonical_url); try { const url = new URL(raw); return url.protocol === "https:" && !url.username && !url.password ? url.href : undefined; } catch { return undefined; } }
function editorialDraft(item: UnknownRecord | undefined, sourceId: string): EditorialDraft {
  const now = new Date().toISOString();
  return { id: asText(item?.id) || uniqueKey("update"), slug: asText(item?.slug), title: asText(item?.title), summary: asText(item?.summary), sourceId: asText(item?.sourceId) || sourceId, sourceUrl: asText(item?.sourceUrl), publishedAt: asText(item?.publishedAt) || now, updatedAt: asText(item?.updatedAt) || now, taskIds: strings(item?.taskIds), productIds: strings(item?.productIds), changes: asText(item?.changes), steps: strings(item?.steps), limitations: strings(item?.limitations), verification: item?.verification === "vendor_claim" ? "vendor_claim" : "unverified", status: "draft", ...(typeof item?.sourceRevisionId === "string" ? { sourceRevisionId: item.sourceRevisionId } : {}), ...(typeof item?.version === "number" ? { expectedVersion: item.version } : {}), ...(typeof item?.sourceItemId === "string" ? { sourceItemId: item.sourceItemId } : {}) };
}
function contentFingerprint(draft: EditorialDraft) { return json({ id: draft.id, slug: draft.slug, title: draft.title, summary: draft.summary, sourceId: draft.sourceId, sourceUrl: draft.sourceUrl, taskIds: draft.taskIds, productIds: draft.productIds, changes: draft.changes, steps: draft.steps, limitations: draft.limitations, publishedAt: draft.publishedAt, verification: draft.verification, sourceItemId: draft.sourceItemId, sourceRevisionId: draft.sourceRevisionId }); }
function SourceConfiguration({ value, disabled, basis, conflict, onChange, onSave, onReload, describedBy }: { value: Source; disabled: boolean; basis?: string; conflict: boolean; onChange: (value: Source) => void; onSave: (event: FormEvent) => void; onReload: () => void; describedBy?: string }) {
  const textFields: [keyof Source, string][] = [["name", "来源名称"], ["type", "来源类型"], ["language", "主要语言"], ["region", "地区"], ["cadence", "更新频率"], ["licenseStatus", "许可状态"], ["health", "健康状态"], ["refreshPolicy", "刷新策略"]];
  return <form className="admin-source-editor" onSubmit={onSave} aria-describedby={describedBy}><p className="account-fine">编辑基准：{shortDate(basis)}。刷新概览不会替换本次编辑的版本。</p>{conflict && <div className="notice warning" role="status"><strong>来源配置已被更新，当前输入仍保留。</strong><p>先复制需要保留的修改，再重新载入。重新载入会替换本表单。</p></div>}<fieldset disabled={disabled}><legend className="sr-only">来源配置</legend><label className="field">来源 ID<input value={value.id} readOnly /></label><div className="admin-form-grid">{textFields.map(([key, label]) => <label className="field" key={key}>{label}<input required value={asText(value[key])} onChange={event => onChange({ ...value, [key]: event.target.value })} /></label>)}<label className="field">可信层级<select value={value.tier} onChange={event => onChange({ ...value, tier: Number(event.target.value) as Source["tier"] })}>{[0, 1, 2, 3, 4].map(tier => <option value={tier} key={tier}>T{tier}</option>)}</select></label><label className="field">采集方式<select value={value.ingest} onChange={event => onChange({ ...value, ingest: event.target.value as Source["ingest"] })}><option value="manual">人工录入</option><option value="rss">RSS</option><option value="api">API</option><option value="repo">代码仓库</option></select></label></div><label className="field">来源主页<input type="url" required value={value.url} onChange={event => onChange({ ...value, url: event.target.value })} /></label><label className="field">允许采集的主机，每行一个<textarea required rows={3} value={value.allowHosts.join("\n")} onChange={event => onChange({ ...value, allowHosts: event.target.value.split("\n") })} /></label><label className="field">许可与引用说明<textarea required rows={3} value={value.licenseNote} onChange={event => onChange({ ...value, licenseNote: event.target.value })} /></label><label className="field">可信依据<textarea required rows={3} value={value.trustBasis} onChange={event => onChange({ ...value, trustBasis: event.target.value })} /></label><label className="field">最近核验时间（ISO 8601，未知留空）<input value={value.checkedAt ?? ""} onChange={event => onChange({ ...value, checkedAt: event.target.value || null })} placeholder="2026-11-01T00:00:00.000Z" /></label><label className="admin-check-line"><input type="checkbox" checked={value.active} onChange={event => onChange({ ...value, active: event.target.checked })} />启用这个来源</label></fieldset><div className="account-actions"><button type="submit" className="button secondary" disabled={disabled || conflict || !basis}>按当前版本保存配置</button><button type="button" className="button ghost" disabled={disabled} onClick={onReload}>重新载入来源配置<RefreshCw size={15} /></button></div></form>;
}
function CandidateComparison({ item, draft, revision, disabled, onApply }: { item: UnknownRecord; draft: EditorialDraft; revision?: CandidateRevision | null; disabled: boolean; onApply: () => void }) {
  const [highlight, setHighlight] = useState("");
  const markRef = useRef<HTMLElement>(null);
  useEffect(() => { if (highlight) markRef.current?.scrollIntoView({ block: "nearest", behavior: "auto" }); }, [highlight]);
  const packet = object(item.body), ai = candidateAi(item), original = asText(packet.originalText), checks = object(packet.aiChecks), fixture = packet.environment === "fixture", blocked = packet.environment !== "live";
  if (draft.sourceRevisionId) return <section className="admin-candidate-review" aria-label="修订原文与人工内容核对"><div className="admin-candidate-state"><EnvBadge environment={asText(packet.environment)} /><span className="badge neutral">本次修订 · 人工核对</span><span className={`badge ${revision?.id === draft.sourceRevisionId && revision.reviewed ? "good" : "warn"}`}>{revision?.id === draft.sourceRevisionId && revision.reviewed ? "已保存内容已采纳" : "当前修订待采纳"}</span></div><p className="notice">此草稿依据新原文整理。旧候选的 AI 筛选、翻译与标题记录不适用于这次修订；修改内容后须重新核对并采纳。</p>{revision?.id === draft.sourceRevisionId ? <div className="admin-candidate-columns"><section><h3>本次修订原文</h3><p className="account-fine">抓取时间：{shortDate(revision.capturedAt)}</p><pre tabIndex={0} aria-label="本次修订的原文">{revision.originalText}</pre>{sourceHref(item) && <a className="text-link" href={sourceHref(item)} target="_blank" rel="noopener noreferrer">核对原文页面<ExternalLink size={14} /></a>}</section><section><h3>上一份保留原文</h3><details><summary>展开对照旧材料</summary><pre tabIndex={0} aria-label="上一份原文">{revision.previousText}</pre></details><p className="account-fine">两份原文分别保留，保存草稿不会改写原始材料。</p></section><section><h3>当前编辑摘要</h3><h4>{draft.title || "标题待填写"}</h4><p>{draft.summary || "摘要待填写"}</p><p className="account-fine">先核对标题与事实，再确认尝试步骤和未验证的限制。保存后才可采纳。</p></section></div> : <p className="notice warning">尚未读取与这份草稿对应的修订原文，请读取最新审核记录后继续核对。</p>}</section>;
  const index = highlight ? original.indexOf(highlight) : -1;
  const fields = [{ label: "标题", ai: ai?.title || "", manual: draft.title }, { label: "摘要", ai: ai?.summary || "", manual: draft.summary }, { label: "变化事实", ai: ai?.claims.map(claim => claim.text).join("\n") || "", manual: draft.changes }, { label: "步骤", ai: ai?.action_steps.join("\n") || "", manual: draft.steps.join("\n") }, { label: "限制", ai: ai?.limitations.join("\n") || "", manual: draft.limitations.join("\n") }];
  return <section className="admin-candidate-review" aria-label="原文、AI 草稿与人工内容对照"><div className="admin-candidate-state"><EnvBadge environment={asText(packet.environment)} /><span className="badge neutral">候选状态：{SOURCE_STATUS[asText(item.status)] ?? (asText(item.status) || "待处理")}</span>{(["screened", "translated", "titled"] as const).map((key, i) => <span className={`badge ${checks[key] === true ? "good" : "warn"}`} key={key}>{["相关性筛选", "中文翻译", "短标题"][i]}：{checks[key] === true ? "已处理" : "未完成"}</span>)}</div>{blocked && <p className="notice warning">{fixture ? "演示候选只用于核对流程，不能保存成普通内容草稿或公开发布。" : "候选环境尚未确认，不能转为普通内容或公开发布。"}</p>}<div className="admin-candidate-columns"><section><h3>原始来源</h3><p className="account-fine">保留采集原文。定位匹配只说明片段存在，不代表来源主张已实测。</p><pre tabIndex={0} aria-label="原始来源文本">{index >= 0 ? <>{original.slice(0, index)}<mark ref={markRef}>{highlight}</mark>{original.slice(index + highlight.length)}</> : original || "原始文本尚未提供。"}</pre>{sourceHref(item) && <a className="text-link" href={sourceHref(item)} target="_blank" rel="noopener noreferrer">核对原文页面<ExternalLink size={14} /></a>}</section><section><h3>AI 草稿</h3>{ai ? <><span className={`badge ${ai.relevant ? "neutral" : "warn"}`}>{ai.relevant ? "AI 建议与任务有关" : "AI 建议不相关"}</span><h4>{ai.title}</h4><p>{ai.summary}</p><p className="account-fine">模型：{asText(object(packet.ai).model) || "未记录"} · 任务：{ai.taskIds.join("、") || "未关联"}</p>{!blocked && <><button className="button secondary" disabled={disabled} onClick={onApply}>带入人工编辑<ArrowRight size={15} /></button><p className="account-fine">此操作只填入表单，不代表采纳、实测或发布。</p></>}</> : <p className="notice warning">{packet.aiError ? `AI 处理失败：${asText(packet.aiError)}。原文仍保留。` : "尚无经过结构校验的 AI 草稿。可以保留候选等待处理，不能把原文截断冒充中文标题。"}</p>}</section><section><h3>{blocked ? "编辑隔离" : "人工编辑差异"}</h3>{blocked ? <p className="account-fine">当前环境不创建普通人工内容草稿。可以核对原始来源与 AI 处理记录，保留退回、拒绝或同环境归并的原因。</p> : <><p className="account-fine">比较的是当前编辑表单与 AI 原始建议，不改写原文或 AI 记录。</p><div className="admin-diff-list">{fields.map(field => <details key={field.label}><summary><strong>{field.label}</strong><span className={`badge ${!field.manual.trim() ? "warn" : field.ai === field.manual ? "neutral" : "good"}`}>{!field.manual.trim() ? "待补" : field.ai === field.manual ? "未改" : ai ? "已改写" : "人工填写"}</span></summary><div><p><span>AI 建议</span>{field.ai || "没有对应内容"}</p><p><span>当前编辑</span>{field.manual || "尚未填写"}</p></div></details>)}</div></>}</section></div>{ai?.claims.length ? <section className="admin-claim-list"><h3>提取事实逐条核对</h3>{ai.claims.map((claim, i) => { const located = original.includes(claim.source_locator); return <article key={`${i}-${claim.source_locator}`}><div><span className="badge neutral">{claim.kind === "vendor_claim" ? "厂商主张" : "原文陈述"}</span><p>{claim.text}</p></div><blockquote>{claim.source_locator}</blockquote><button className="button ghost" disabled={!located} onClick={() => setHighlight(claim.source_locator)}>{located ? "定位原文片段" : "定位失效，需重核对"}</button></article>; })}</section> : null}</section>;
}
function EnvBadge({ environment }: { environment: string }) { return <span className={`badge ${environment === "live" ? "neutral" : "warn"}`}>{environment === "fixture" ? "演示环境 · 非真实评测" : environment === "live" ? "真实环境" : "环境未知 · 不可发布"}</span>; }

export function AdminConsole() {
  const [session, setSession] = useState<SessionInfo>();
  const [overview, setOverview] = useState<Overview>();
  const [area, setArea] = useState<Area>("overview");
  const [openedAreas, setOpenedAreas] = useState<Area[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [denied, setDenied] = useState(false);
  const [suiteId, setSuiteId] = useState("");
  const [sourceId, setSourceId] = useState("");
  const [runId, setRunId] = useState("");
  const [environment, setEnvironment] = useState<"fixture" | "live">("fixture");
  const [candidateIds, setCandidateIds] = useState<string[]>([]);
  const [caseIds, setCaseIds] = useState<string[]>([]);
  const [repetitions, setRepetitions] = useState(1);
  const [sourceUrl, setSourceUrl] = useState("");
  const [sourceDraft, setSourceDraft] = useState<Source>();
  const [sourceBasis, setSourceBasis] = useState<string>();
  const [sourceOriginal, setSourceOriginal] = useState("");
  const [sourceConflict, setSourceConflict] = useState(false);
  const [protocolJson, setProtocolJson] = useState("");
  const [protocolBasis, setProtocolBasis] = useState<number>();
  const [protocolConflict, setProtocolConflict] = useState(false);
  const [output, setOutput] = useState("");
  const [failure, setFailure] = useState("");
  const [gates, setGates] = useState<Record<string, "pass" | "fail" | "unknown">>({});
  const [scores, setScores] = useState<Record<string, { value: number | null; evidence: string }>>({});
  const [elapsed, setElapsed] = useState("");
  const [human, setHuman] = useState("");
  const [cost, setCost] = useState("");
  const [evidenceIds, setEvidenceIds] = useState("");
  const [reviewReason, setReviewReason] = useState("");
  const [license, setLicense] = useState("");
  const [redacted, setRedacted] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File>();
  const [selectedSource, setSelectedSource] = useState<UnknownRecord>();
  const [draftContent, setDraftContent] = useState<EditorialDraft>();
  const [storedContent, setStoredContent] = useState<EditorialDraft>();
  const [savedContentInput, setSavedContentInput] = useState("");
  const [candidateReview, setCandidateReview] = useState<CandidateReviewData>();
  const [candidateReason, setCandidateReason] = useState("");
  const [candidateBusy, setCandidateBusy] = useState(false);
  const [mergeTarget, setMergeTarget] = useState<UnknownRecord>();
  const [mergeLoading, setMergeLoading] = useState(false);
  const mergeRead = useRef(new LatestRequest());
  const contentHeading = useRef<HTMLHeadingElement>(null);
  const contentFocusRequested = useRef(false);
  const dirtyRevisions = useRef(new Set<string>());
  const trackRevisionDirty = useCallback((id: string, dirty: boolean) => { if (dirty) dirtyRevisions.current.add(id); else dirtyRevisions.current.delete(id); }, []);
  const [candidateConflict, setCandidateConflict] = useState(false);
  const [outputRedacted, setOutputRedacted] = useState(false);
  const [publicationDraft, setPublicationDraft] = useState<SuitePublication>();
  const [publicationConflict, setPublicationConflict] = useState(false);
  const [contentStatus, setContentStatus] = useState("draft");
  const [entityKind, setEntityKind] = useState("method");
  const [entityJson, setEntityJson] = useState("");
  const [entityBasis, setEntityBasis] = useState<{ kind: string; id: string; version: number }>();
  const [entityOriginal, setEntityOriginal] = useState("");
  const [entityConflict, setEntityConflict] = useState(false);
  const [entityStatus, setEntityStatus] = useState<"draft" | "published">("draft");
  const [jobFilter, setJobFilter] = useState("all");
  const receipts = useRef<Record<string, { signature: string; key: string }>>({});
  const overviewRead = useRef(new LatestRequest());
  const readonly = overview?.readOnly ?? session?.readOnly ?? true;
  const suite = overview?.catalog.suites.find(item => item.id === suiteId);
  const selectedRun = overview?.runs.find(item => item.id === runId);
  const runSuite = overview?.suiteVersions?.find(item => item.id === selectedRun?.suiteId && item.version === selectedRun.suiteVersion) ?? overview?.catalog.suites.find(item => item.id === selectedRun?.suiteId && item.version === selectedRun.suiteVersion);
  const source = overview?.catalog.sources.find(item => item.id === sourceId);
  const selectedFixture = object(selectedSource?.body).environment === "fixture";
  const candidateBlocked = Boolean(selectedSource && object(selectedSource.body).environment !== "live");
  const contentHasPublicVersion = Boolean(draftContent && overview?.catalog.updates.some(item => item.id === draftContent.id));
  const candidateHasPublicContent = Boolean(selectedSource && contentHasPublicVersion);
  const candidateContentStale = Boolean(candidateReview?.linkedContent && draftContent?.expectedVersion !== candidateReview.linkedContent.version);
  const contentDirty = Boolean(draftContent && contentFingerprint(draftContent) !== savedContentInput);
  const candidateSourceReviewed = Boolean(selectedSource?.status === "approved" && (!draftContent?.sourceRevisionId || (candidateReview?.revision?.id === draftContent.sourceRevisionId && candidateReview.revision.reviewed && !candidateContentStale && !contentDirty)));
  const sourceDirty = Boolean(sourceDraft && json(sourceDraft) !== sourceOriginal);
  const publicationSuite = publicationDraft && (overview?.suiteVersions ?? overview?.catalog.suites)?.find(item => item.id === publicationDraft.suiteId && item.version === publicationDraft.suiteVersion);
  function resultInput() {
    if (!selectedRun || !runSuite) return undefined;
    return { runId, output, failure: failure || null, gates: Object.fromEntries(runSuite.gates.map(gate => [gate.id, gates[gate.id] ?? "unknown"])), scores: Object.fromEntries(runSuite.dimensions.map(dimension => [dimension.id, scores[dimension.id] ?? { value: null, evidence: "" }])), evidenceIds: csv(evidenceIds).sort(), elapsedMs: elapsed === "" ? null : Number(elapsed) * 1000, humanMinutes: human === "" ? null : Number(human), cost: cost === "" ? null : Number(cost) };
  }
  const storedResult = selectedRun && runSuite ? { runId, output: selectedRun.output, failure: selectedRun.failure || null, gates: Object.fromEntries(runSuite.gates.map(gate => [gate.id, selectedRun.gates[gate.id] ?? "unknown"])), scores: Object.fromEntries(runSuite.dimensions.map(dimension => [dimension.id, selectedRun.scores[dimension.id] ?? { value: null, evidence: "" }])), evidenceIds: [...selectedRun.evidenceIds].sort(), elapsedMs: selectedRun.elapsedMs, humanMinutes: selectedRun.humanMinutes, cost: selectedRun.cost } : undefined;
  const resultDirty = Boolean(storedResult && JSON.stringify(resultInput()) !== JSON.stringify(storedResult));

  const load = useCallback(async () => overviewRead.current.run(async signal => {
    const info = await accountApi<SessionInfo>("/api/auth/session", { signal });
    const data = info.user && ["editor", "admin"].includes(info.user.role) ? await accountApi<Overview>("/api/admin/overview", { signal }) : undefined;
    return { info, data };
  }, ({ info, data }) => {
    setSession(info); setOverview(data); setDenied(!data);
    if (data) {
      setSuiteId(current => current || data.catalog.suites[0]?.id || "");
      setSourceId(current => current || data.catalog.sources[0]?.id || "");
    }
  }), []);
  useEffect(() => { let active = true; const reads = overviewRead.current; Promise.resolve().then(load).catch(failure => { if (active) { setError(accountError(failure)); if (failure instanceof AccountApiError && [401, 403].includes(failure.status)) setDenied(true); } }).finally(() => { if (active) setLoading(false); }); return () => { active = false; reads.cancel(); }; }, [load]);

  useEffect(() => { const reads = mergeRead.current; return () => reads.cancel(); }, []);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => { if (!contentDirty && dirtyRevisions.current.size === 0) return; event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [contentDirty]);

  useEffect(() => {
    if (area === "content" && contentFocusRequested.current) {
      contentHeading.current?.focus(); contentFocusRequested.current = false;
    }
  }, [area, draftContent?.id]);

  function changeArea(next: Area) {
    setArea(next); setError(""); setNotice("");
    if (["catalog", "maintenance", "source-health"].includes(next)) setOpenedAreas(current => current.includes(next) ? current : [...current, next]);
  }

  async function act(work: () => Promise<unknown>, success: string, refresh = true) {
    if (busy) return false;
    setBusy(true); setError(""); setNotice("");
    try { await work(); setNotice(success); if (refresh) await load(); return true; }
    catch (failed) {
      setError(accountError(failed));
      if (failed instanceof AccountApiError && [401, 403].includes(failed.status)) { setDenied(true); setOverview(undefined); }
      if (failed instanceof AccountApiError && failed.code === "READ_ONLY_PREVIEW") { setSession(current => current ? { ...current, readOnly: true } : current); setOverview(current => current ? { ...current, readOnly: true } : current); }
      return false;
    }
    finally { setBusy(false); }
  }
  function chooseSuite(nextId: string) {
    if (protocolBasis !== undefined && !window.confirm("切换协议会替换尚未保存的协议编辑。确定继续吗？")) return;
    setSuiteId(nextId); setCandidateIds([]); setCaseIds([]); setProtocolJson(""); setProtocolBasis(undefined); setProtocolConflict(false);
  }
  function chooseRun(nextId: string) {
    if (nextId !== runId && resultDirty && !window.confirm("这条评测有未保存的修改。切换会丢弃这些修改，确定继续吗？")) return;
    setRunId(nextId); const run = overview?.runs.find(item => item.id === nextId);
    setOutput(run?.output ?? ""); setFailure(run?.failure ?? ""); setGates(run?.gates ?? {}); setScores(run?.scores ?? {});
    setElapsed(run?.elapsedMs == null ? "" : String(run.elapsedMs / 1000)); setHuman(run?.humanMinutes == null ? "" : String(run.humanMinutes)); setCost(run?.cost == null ? "" : String(run.cost)); setEvidenceIds(run?.evidenceIds.join(", ") ?? ""); setReviewReason(""); setOutputRedacted(false);
  }
  function chooseSource(nextId: string) {
    if (sourceDirty && !window.confirm("切换来源会替换尚未保存的来源配置。确定继续吗？")) return;
    const next = overview?.catalog.sources.find(item => item.id === nextId);
    setSourceId(nextId); setSourceUrl(next?.url ?? ""); setSourceDraft(undefined); setSourceBasis(undefined); setSourceOriginal(""); setSourceConflict(false);
  }
  function beginSourceEdit() {
    if (!source) return;
    setSourceDraft(structuredClone(source)); setSourceOriginal(json(source)); setSourceBasis(overview?.sourceMetadata?.[source.id]?.updatedAt); setSourceConflict(false);
  }
  async function reloadSource() {
    if ((sourceDirty || sourceConflict) && !window.confirm("重新载入会替换当前未保存的来源配置。请先复制需要保留的修改。确定重新载入吗？")) return;
    await act(async () => { const latest = await accountApi<Overview>("/api/admin/overview"); const next = latest.catalog.sources.find(item => item.id === sourceId); if (!next) throw new Error("这条来源已不存在，当前输入仍保留。"); setOverview(latest); setSourceDraft(structuredClone(next)); setSourceOriginal(json(next)); setSourceBasis(latest.sourceMetadata?.[next.id]?.updatedAt); setSourceConflict(false); }, "已载入来源的最新配置与编辑版本。", false);
  }
  async function saveSource(event: FormEvent) {
    event.preventDefault(); if (!sourceDraft || !sourceBasis) return;
    await act(async () => { try { const saved = await accountApi<Source & { updatedAt: string }>("/api/admin/sources", { method: "POST", body: json({ source: { ...sourceDraft, allowHosts: sourceDraft.allowHosts.map(host => host.trim()).filter(Boolean) }, expectedUpdatedAt: sourceBasis }) }); const { updatedAt, ...next } = saved; setSourceDraft(next); setSourceOriginal(json(next)); setSourceBasis(updatedAt); setSourceConflict(false); } catch (failed) { if (failed instanceof AccountApiError && failed.status === 409) setSourceConflict(true); throw failed; } }, "来源配置已保存，并留存变更记录。");
  }
  async function createRun(event: FormEvent) {
    event.preventDefault(); if (!suite) return;
    const payload = { suiteId: suite.id, suiteVersion: suite.version, candidateIds, caseIds, repetitions, environment, mode: "manual" };
    const signature = json(payload); if (receipts.current.evaluation?.signature !== signature) receipts.current.evaluation = { signature, key: uniqueKey("manual-evaluation") };
    const complete = await act(() => accountApi("/api/admin/eval-runs", { method: "POST", body: json({ ...payload, idempotencyKey: receipts.current.evaluation.key }) }), "评测任务已排队。运行记录由独立 worker 创建；执行完成后回到这里填写或复核证据。");
    if (complete) delete receipts.current.evaluation;
  }
  async function createIngestion(event: FormEvent) {
    event.preventDefault(); if (!source) return;
    const payload = { sourceId, url: sourceUrl || source.url, environment };
    const signature = json(payload); if (receipts.current.ingestion?.signature !== signature) receipts.current.ingestion = { signature, key: uniqueKey("source-ingest") };
    const complete = await act(() => accountApi("/api/admin/ingestion-jobs", { method: "POST", body: json({ ...payload, idempotencyKey: receipts.current.ingestion.key }) }), "采集任务已排队。完成后仍需审核，抓取成功不会直接发布。");
    if (complete) delete receipts.current.ingestion;
  }
  async function saveResult(event: FormEvent) {
    event.preventDefault(); if (!selectedRun || !runSuite) return;
    setOutputRedacted(false); await act(() => accountApi("/api/admin/manual-result", { method: "POST", body: json(resultInput()) }), "结果已保存，仍需复核。保存输出不会自动发布评测结论。");
  }
  async function upload(event: FormEvent) {
    event.preventDefault(); if (!selectedFile || !selectedRun) return;
    const form = new FormData(); form.set("file", selectedFile); form.set("environment", selectedRun.environment); form.set("origin", selectedRun.environment === "fixture" ? "demo_fixture" : "first_party_test"); form.set("license", license); form.set("redacted", String(redacted));
    await act(async () => { const asset = await accountApi<{ id: string }>("/api/admin/uploads", { method: "POST", body: form }); setEvidenceIds(current => [...new Set([...csv(current), asset.id])].join(", ")); setSelectedFile(undefined); setOutputRedacted(false); }, "证据已上传到本站私有存储，编号已加入本次表单。还需保存结果才会绑定到运行。");
  }
  async function review(decision: "confirmed" | "rejected") {
    if (!selectedRun || reviewReason.trim().length < 5) { setError("请先填写复核依据。缺失证据的结果不能确认发布。"); return; }
    if (resultDirty) { setError("当前录入有未保存修改，请先保存结果再复核。原始输入仍保留。"); return; }
    if (decision === "confirmed" && !outputRedacted) { setError("请独立核对结果正文、失败记录、评分依据与复核理由的脱敏和公开权限。"); return; }
    await act(() => accountApi("/api/admin/review", { method: "POST", body: json({ runId, decision, reason: reviewReason, ...(decision === "confirmed" ? { outputRedacted: true } : {}) }) }), decision === "confirmed" ? "复核操作已记录。公开展示仍受环境、证据和完整性规则约束。" : "已退回，并保留原因与原始记录。");
  }
  async function saveProtocolVersion() {
    if (!suite) return;
    const complete = await act(async () => { try { return await accountApi("/api/admin/protocol", { method: "POST", body: json({ suite: JSON.parse(protocolBasis === undefined ? json({ ...suite, version: suite.version + 1, frozenAt: new Date().toISOString() }) : protocolJson) as EvaluationSuite, expectedVersion: protocolBasis ?? suite.version }) }); } catch (failed) { if (failed instanceof AccountApiError && failed.status === 409) setProtocolConflict(true); throw failed; } }, "新协议版本已保存。旧评测不会按新权重重算。");
    if (complete) { setProtocolJson(""); setProtocolBasis(undefined); setProtocolConflict(false); }
  }
  async function reloadProtocol() {
    if (protocolBasis !== undefined && !window.confirm("重新载入会替换当前未保存的协议编辑。请先复制需要保留的修改。确定继续吗？")) return;
    await act(async () => { const latest = await accountApi<Overview>("/api/admin/overview"); if (!latest.catalog.suites.some(item => item.id === suiteId)) throw new Error("没有读取到当前协议，编辑输入仍保留。"); setOverview(latest); setProtocolJson(""); setProtocolBasis(undefined); setProtocolConflict(false); }, "已载入最新协议。重新编辑将基于这个冻结版本创建下一版。", false);
  }
  function putDraft(next: EditorialDraft, status: string) { setDraftContent(next); setStoredContent(next); setSavedContentInput(contentFingerprint(next)); setContentStatus(status); }
  async function openCandidate(item: UnknownRecord, preserveDraft = false) {
    if (busy || candidateBusy) return;
    if (!preserveDraft && contentDirty && !window.confirm("切换候选会替换尚未保存的内容编辑。确定继续吗？")) return;
    mergeRead.current.cancel(); setMergeLoading(false); setMergeTarget(undefined);
    setCandidateBusy(true);
    const complete = await act(async () => {
      const [data, latest] = await Promise.all([accountApi<CandidateReviewData>(`/api/admin/source-items/${encodeURIComponent(asText(item.id))}/review`), accountApi<Overview>("/api/admin/overview")]);
      if (latest) setOverview(latest);
      setSelectedSource(data.item); setCandidateReview(data); setCandidateConflict(false); setMergeTarget(undefined);
      if (!preserveDraft) {
        setCandidateReason("");
        const linked = data.linkedContent;
        const next = linked ? { ...editorialDraft({ ...linked.body, id: linked.id, version: linked.version } as unknown as UnknownRecord, asText(data.item.source_id)), sourceItemId: asText(data.item.id) } : { ...editorialDraft(undefined, asText(data.item.source_id)), sourceUrl: asText(data.item.canonical_url), sourceItemId: asText(data.item.id) };
        putDraft(next, linked?.status ?? "draft");
      }
    }, "已读取候选原文、AI 草稿与审核历史。", false);
    setCandidateBusy(false); return complete;
  }
  async function newDraft(item?: UnknownRecord) {
    if (busy || candidateBusy) return;
    const editingItem = (overview?.contentDrafts?.find(record => record.id === item?.id) as unknown as UnknownRecord | undefined) ?? item;
    const candidate = editingItem?.canonical_url && editingItem.source_id ? editingItem : editingItem?.sourceItemId ? overview?.sourceItems.find(row => row.id === editingItem.sourceItemId) : undefined;
    if (candidate) { await openCandidate(candidate); return; }
    if (contentDirty && !window.confirm("切换内容会替换尚未保存的编辑。确定继续吗？")) return;
    mergeRead.current.cancel(); setMergeLoading(false);
    setSelectedSource(undefined); setCandidateReview(undefined); setCandidateReason(""); setCandidateConflict(false); setMergeTarget(undefined);
    const next = editorialDraft(editingItem, sourceId); next.expectedVersion = typeof editingItem?.version === "number" ? editingItem.version : overview?.contentVersions?.[asText(editingItem?.id)];
    putDraft(next, asText(editingItem?.status) || "draft");
  }
  async function openRevisionContent(sourceItemId: string) {
    const opened = await openCandidate({ id: sourceItemId });
    if (opened) { contentFocusRequested.current = true; changeArea("content"); }
  }
  async function chooseMergeTarget(id: string) {
    setMergeTarget(undefined); setError("");
    if (!id) { mergeRead.current.cancel(); setMergeLoading(false); return; }
    setMergeLoading(true);
    try {
      const completed = await mergeRead.current.run(signal => accountApi<CandidateReviewData>(`/api/admin/source-items/${encodeURIComponent(id)}/review`, { signal }), data => setMergeTarget(data.item));
      if (completed) setMergeLoading(false);
    } catch (failed) { setError(accountError(failed)); setMergeLoading(false); }
  }
  function applyAiDraft() {
    if (!selectedSource || !draftContent || candidateBlocked || draftContent.sourceRevisionId) return;
    const ai = candidateAi(selectedSource); if (!ai) return;
    if (contentDirty && !window.confirm("带入 AI 建议会替换当前标题、摘要、事实、任务、步骤与限制。确定继续吗？")) return;
    setDraftContent({ ...draftContent, title: ai.title, summary: ai.summary, taskIds: ai.taskIds, changes: ai.claims.map(claim => claim.text).join("\n"), steps: ai.action_steps, limitations: ai.limitations });
    setNotice("AI 建议已带入未保存表单。请逐项核对原文后保存草稿，再记录采纳决定。");
  }
  async function reviewCandidate(decision: "accept" | "return" | "reject" | "merge") {
    if (!selectedSource || !candidateReview || candidateReason.trim().length < 5) { setError("请先读取候选并填写至少五个字的审核原因。"); return; }
    if (decision === "accept" && (candidateBlocked || !draftContent?.expectedVersion || contentDirty || candidateContentStale || !["draft", "needs_review"].includes(contentStatus))) { setError("先保存与这个真实来源一致的最新内容草稿，再采纳候选。未保存的输入仍保留。"); return; }
    if (decision === "merge" && !mergeTarget) { setError("请选择并核对同环境的主候选。"); return; }
    const payload = { decision, reason: candidateReason.trim(), expectedUpdatedAt: asText(selectedSource.updated_at), ...(decision === "accept" ? { contentId: draftContent?.id, expectedContentVersion: draftContent?.expectedVersion } : {}), ...(decision === "merge" ? { mergeIntoId: asText(mergeTarget?.id), targetExpectedUpdatedAt: asText(mergeTarget?.updated_at) } : {}) };
    const signature = json({ sourceItemId: selectedSource.id, ...payload }); if (receipts.current.sourceReview?.signature !== signature) receipts.current.sourceReview = { signature, key: uniqueKey("source-review") };
    const complete = await act(async () => { try { const data = await accountApi<CandidateReviewData>(`/api/admin/source-items/${encodeURIComponent(asText(selectedSource.id))}/review`, { method: "POST", body: json({ ...payload, idempotencyKey: receipts.current.sourceReview.key }) }); setSelectedSource(data.item); setCandidateReview(data); setCandidateConflict(false); setCandidateReason(""); setMergeTarget(undefined); } catch (failed) { if (failed instanceof AccountApiError && failed.status === 409) setCandidateConflict(true); throw failed; } }, decision === "accept" ? "已采纳来源并绑定已保存内容，尚未公开发布。" : decision === "merge" ? "已记录重复关系，保留两份原文与审核原因。" : decision === "return" ? "已退回待审核，保留原文、AI 草稿和原因。" : "已拒绝候选，保留原始记录与原因。");
    if (complete) delete receipts.current.sourceReview;
  }
  async function saveContent(status: string) {
    if (!draftContent) return;
    if (candidateBlocked) { setError("演示或环境未确认的候选不能保存为普通内容草稿。请先核对来源环境。"); return; }
    if (status === "published" && selectedSource && !candidateSourceReviewed) { setError("请先保存草稿并采纳本次来源或修订，再申请发布。"); return; }
    const requestContent = status === "archived" && storedContent ? storedContent : draftContent;
    await act(async () => { const savedContent = await accountApi<Update & { version: number; status: string }>("/api/admin/content", { method: "POST", body: json({ ...requestContent, status }) }); const next = { ...savedContent, expectedVersion: savedContent.version, sourceItemId: savedContent.sourceItemId ?? draftContent.sourceItemId }; if (status === "archived" && contentDirty) { setStoredContent(next); setSavedContentInput(contentFingerprint(next)); setDraftContent({ ...draftContent, expectedVersion: savedContent.version, updatedAt: savedContent.updatedAt }); setContentStatus(savedContent.status); } else putDraft(next, savedContent.status); if (selectedSource) { const data = await accountApi<CandidateReviewData>(`/api/admin/source-items/${encodeURIComponent(asText(selectedSource.id))}/review`); setCandidateReview(data); } }, status === "published" ? "发布检查已通过，内容已更新。" : status === "archived" ? "已撤回当前公开版本，保留草稿历史与审核记录。表单中尚未保存的修改仍保留。" : "编辑内容已保存。未发布草稿不会进入公开接口。");
  }
  function choosePublication(key: string) {
    const next = overview?.publications?.suites.find(record => `${record.suiteId}:${record.suiteVersion}` === key); if (!next) return;
    if (publicationDraft && !window.confirm("切换会替换当前公开权限表单。确定继续吗？")) return;
    setPublicationDraft({ ...next }); setPublicationConflict(false);
  }
  async function reloadPublication() {
    if (!publicationDraft || !window.confirm("重新载入会替换当前公开权限与原因。确定继续吗？")) return;
    await act(async () => { const data = await accountApi<Publications>("/api/admin/publication"); const next = data.suites.find(record => record.suiteId === publicationDraft.suiteId && record.suiteVersion === publicationDraft.suiteVersion); if (!next) throw new Error("没有读取到对应冻结版本的公开设置，当前输入仍保留。"); setOverview(current => current ? { ...current, publications: data } : current); setPublicationDraft({ ...next }); setPublicationConflict(false); }, "已载入最新公开权限及版本。", false);
  }
  async function savePublication(event: FormEvent) {
    event.preventDefault(); if (!publicationDraft) return;
    await act(async () => { try { const saved = await accountApi<SuitePublication>("/api/admin/publication", { method: "POST", body: json({ suiteId: publicationDraft.suiteId, suiteVersion: publicationDraft.suiteVersion, materialsPublic: publicationDraft.materialsPublic, reason: publicationDraft.reason, expectedVersion: publicationDraft.version }) }); setPublicationDraft(saved); setPublicationConflict(false); } catch (failed) { if (failed instanceof AccountApiError && failed.status === 409) setPublicationConflict(true); throw failed; } }, "公开权限已单独保存。冻结协议与历史评测口径保持原始版本。");
  }
  function entityPayload() {
    const entity = JSON.parse(entityJson) as Record<string, unknown>;
    const entityId = typeof entity.id === "string" ? entity.id : "";
    return { kind: entityKind, entity, status: entityStatus, expectedVersion: entityBasis?.kind === entityKind && entityBasis.id === entityId ? entityBasis.version : 0 };
  }
  function openEntity(data: Overview, kind: string, id: string) {
    if (entityJson !== entityOriginal && !window.confirm("载入实体会替换当前未保存的资料。确定继续吗？")) return;
    const items = kind === "method" ? data.catalog.methods : kind === "product" ? data.catalog.products : kind === "skill" ? data.catalog.skills : kind === "task" ? data.catalog.tasks : data.catalog.scenarios;
    const revision = data.entityVersions?.[`${kind}:${id}`] ?? 0;
    const latestDraft = data.entityDrafts?.find(item => item.kind === kind && item.entity_id === id && item.version === revision);
    const entity = latestDraft?.body ?? items.find(item => item.id === id); if (!entity) { setError("没有读取到当前实体，输入仍保留。"); return; }
    const next = typeof entity === "string" ? entity : json(entity);
    setEntityKind(kind); setEntityJson(next); setEntityOriginal(next); setEntityBasis({ kind, id, version: revision }); setEntityConflict(false); setEntityStatus("draft");
  }
  async function reloadEntity() {
    if (!entityBasis) { setError("请先从条目列表载入实体，再编辑现有资料。新增实体可以使用新的 ID。"); return; }
    await act(async () => { const data = await accountApi<Overview>("/api/admin/overview"); openEntity(data, entityBasis.kind, entityBasis.id); setOverview(data); }, "已读取最新实体列表。重新载入只在确认替换表单后更新编辑版本。", false);
  }
  async function saveEntity() {
    await act(async () => { try { const saved = await accountApi<{ kind: string; entity: UnknownRecord; version: number }>("/api/admin/entities", { method: "POST", body: json(entityPayload()) }); const next = json(saved.entity); setEntityJson(next); setEntityOriginal(next); setEntityBasis({ kind: saved.kind, id: asText(saved.entity.id), version: saved.version }); setEntityConflict(false); } catch (failed) { if (failed instanceof AccountApiError && failed.status === 409) setEntityConflict(true); throw failed; } }, "资料已通过校验并保存，变更已记录。");
  }
  if (loading) return <div className="container admin-page"><section className="panel account-loading" role="status">正在核对管理权限…</section></div>;
  if (denied || !overview) return <div className="container admin-page"><section className="panel admin-denied"><ShieldCheck size={30} /><h1>内容维护与评测后台</h1><p>只有编辑或管理员可以查看草稿、运行记录和私有证据。</p>{error && <p className="notice error" role="alert">{error}</p>}{session?.readOnly && <p className="notice warning">当前为只读预览。完整后台在本地持久化环境运行，需先由命令行创建管理员。</p>}<div className="account-actions"><Link className="button" href="/login?next=%2Fadmin">登录管理账号<ArrowRight size={16} /></Link><Link className="button secondary" href="/evaluations">查看公开评测</Link><button className="button ghost" onClick={() => { setLoading(true); void load().catch(failure => setError(accountError(failure))).finally(() => setLoading(false)); }}>重新检查</button></div></section></div>;
  const { catalog } = overview;
  return <div className="container admin-page"><header className="account-heading"><div><p className="eyebrow">来源 → 方法 → 实测 → 复核</p><h1>内容与评测维护</h1></div><div className="account-actions"><span className="badge neutral">{session?.user?.name} · {session?.user?.role === "admin" ? "管理员" : "编辑"}</span><button className="button secondary" disabled={busy} onClick={() => void act(async () => undefined, "已读取最新记录。")}>{busy ? <LoaderCircle size={16} className="admin-spin" /> : <RefreshCw size={16} />}刷新</button></div></header>
    {readonly && <div className="notice warning" role="status">只读预览：没有可持续写入的生产数据库。编辑与任务操作已禁用；本地运行后可维护真实记录。</div>}
    <nav className="tabs admin-tabs" aria-label="后台工作区">{AREAS.map(([id, title]) => <button key={id} type="button" aria-pressed={area === id} onClick={() => changeArea(id)}>{title}</button>)}</nav>
    {error && <div className="notice error" role="alert" id="admin-error">{error}</div>}{notice && <div className="notice" role="status">{notice}</div>}{busy && <p className="account-fine" role="status">正在处理本次操作，输入仍保留。</p>}
    {area === "overview" && <><div className="admin-summary-grid">{[["待复核运行", overview.runs.filter(run => run.reviewStatus === "pending").length], ["排队任务", overview.jobs.filter(job => job.status === "queued").length], ["异常任务", overview.jobs.filter(job => ["failed", "partial"].includes(job.status)).length], ["来源条目", overview.sourceItems.length]].map(([name, value]) => <div className="panel admin-summary" key={String(name)}><span>{name}</span><strong>{value}</strong></div>)}</div><div className="admin-overview-grid"><section className="panel"><div className="section-head"><h2>先处理需要判断的内容</h2><button className="text-link" onClick={() => setArea("runs")}>打开复核<ArrowRight size={15} /></button></div>{overview.runs.filter(run => run.reviewStatus === "pending").slice(0, 6).map(run => <button className="admin-record" key={run.id} onClick={() => { chooseRun(run.id); setArea("runs"); }}><span><strong>{catalog.suites.find(item => item.id === run.suiteId)?.title ?? run.suiteId}</strong><small>{run.candidateId} · {run.caseId} · 第 {run.repetition} 次</small></span><EnvBadge environment={run.environment} /></button>)}{!overview.runs.some(run => run.reviewStatus === "pending") && <p className="muted">没有待复核的运行。可以先创建固定协议下的手工评测任务。</p>}</section><section className="panel"><h2>维护顺序</h2><ol className="admin-guide"><li>核对来源与使用许可，再导入候选。</li><li>固定任务协议、案例材料和参评版本。</li><li>运行后保留输出、失败与人工介入。</li><li>复核证据与硬门槛，再形成公开结论。</li></ol><p className="account-fine">演示环境的结果不会成为公开实测。一个人兼任执行与复核时，记录里会保留相同身份。</p></section></div></>}
    {area === "sources" && <div className="admin-split">
      <section className="panel"><div className="section-head"><h2>来源注册表</h2><span className="badge neutral">{catalog.sources.length} 个</span></div><div className="admin-source-list">{catalog.sources.map(item => <button key={item.id} disabled={busy} className={`admin-record${sourceId === item.id ? " is-selected" : ""}`} onClick={() => chooseSource(item.id)}><span><strong>{item.name}</strong><small>T{item.tier} · {item.ingest} · {item.health}</small></span><span className="badge neutral">{item.active ? "启用" : "停用"}</span></button>)}</div></section>
      {source && <section className="panel admin-form"><h2>{source.name}</h2><p className="muted">{source.trustBasis}</p><a className="text-link" href={source.url} target="_blank" rel="noopener noreferrer">打开来源<ExternalLink size={15} /></a><dl className="admin-facts"><div><dt>许可状态</dt><dd>{source.licenseStatus}</dd></div><div><dt>许可与引用</dt><dd>{source.licenseNote}</dd></div><div><dt>允许域名</dt><dd>{source.allowHosts.join("、") || "未配置"}</dd></div><div><dt>上次核验</dt><dd>{shortDate(source.checkedAt)}</dd></div><div><dt>刷新策略</dt><dd>{source.refreshPolicy}</dd></div><div><dt>配置更新时间</dt><dd>{shortDate(overview.sourceMetadata?.[source.id]?.updatedAt)}</dd></div></dl>
        <form aria-describedby={error ? "admin-error" : undefined} onSubmit={event => void createIngestion(event)}><h3>创建采集任务</h3><label className="field">运行环境<select value={environment} onChange={event => setEnvironment(event.target.value as "fixture" | "live")}><option value="fixture">离线演示：固定样例</option><option value="live">真实来源：仅允许列表内地址</option></select></label><label className="field">公开来源 URL<input type="url" required value={sourceUrl || source.url} onChange={event => setSourceUrl(event.target.value)} /></label><button className="button" disabled={busy || readonly} type="submit">加入采集队列<ArrowRight size={16} /></button></form>
        <details className="admin-advanced"><summary>来源配置与编辑版本<ChevronDown size={15} /></summary><p className="account-fine">服务端校验域名与使用许可，并按读取时的更新时间保存。不会覆盖其他编辑刚保存的配置。</p>{sourceDraft ? <SourceConfiguration value={sourceDraft} disabled={busy || readonly} basis={sourceBasis} conflict={sourceConflict} onChange={setSourceDraft} onSave={event => void saveSource(event)} onReload={() => void reloadSource()} describedBy={error ? "admin-error" : undefined} /> : <button className="button secondary" disabled={busy || readonly} onClick={beginSourceEdit}>读取当前配置，开始编辑</button>}</details>
      </section>}
    </div>}
    {area === "content" && <div className="admin-split admin-content-workspace">
      <section className="panel"><div className="section-head"><h2>待处理内容</h2><button className="button secondary" disabled={busy || candidateBusy} onClick={() => void newDraft()}>新建草稿</button></div>
        <h3>来源候选</h3>{overview.sourceItems.length ? <div className="admin-source-list">{overview.sourceItems.map((item, index) => <button disabled={busy || candidateBusy} className={`admin-record${selectedSource?.id === item.id ? " is-selected" : ""}`} key={asText(item.id) || String(index)} onClick={() => void newDraft(item)}><span><strong>{candidateAi(item)?.title || "待处理中文标题"}</strong><small>{catalog.sources.find(source => source.id === item.source_id)?.name || asText(item.source_id)} · {SOURCE_STATUS[asText(item.status)] ?? asText(item.status)}</small><small>{object(item.body).environment === "fixture" ? "演示候选" : object(item.body).environment === "live" ? "真实候选" : "环境未确认"} · {shortDate(item.updated_at)}</small></span><ArrowRight size={15} /></button>)}</div> : <p className="account-fine">尚无候选。先在来源工作区加入采集队列。</p>}
        <h3>编辑版本</h3>{overview.contentDrafts?.map(item => <button disabled={busy || candidateBusy} key={`${item.id}-${item.version}`} className="admin-record" onClick={() => void newDraft(item as unknown as UnknownRecord)}><span><strong>{item.title || "未命名草稿"}</strong><small>版本 {item.version} · {CONTENT_STATUS[item.status] ?? item.status}</small></span><ArrowRight size={15} /></button>)}<h3>已收录内容</h3>{catalog.updates.map(item => <button disabled={busy || candidateBusy} key={item.id} className="admin-record" onClick={() => void newDraft(item as unknown as UnknownRecord)}><span><strong>{item.title}</strong><small>{CONTENT_STATUS[item.status] ?? item.status} · 未实测</small></span><ArrowRight size={15} /></button>)}
      </section>
      {draftContent ? <section className="panel admin-form"><div className="section-head"><h2 ref={contentHeading} tabIndex={-1}>{selectedSource ? "来源核对与人工编辑" : "编辑内容"}</h2><span className="badge neutral">{CONTENT_STATUS[contentStatus] ?? contentStatus}</span></div>
        {selectedSource && <><div className="admin-review-toolbar"><p className="account-fine">候选编辑基准：{shortDate(selectedSource.updated_at)}</p><button className="button ghost" disabled={busy || candidateBusy} onClick={() => void openCandidate(selectedSource, true)}>读取最新审核记录<RefreshCw size={15} /></button>{candidateContentStale && <button className="button secondary" disabled={busy || candidateBusy} onClick={() => void openCandidate(selectedSource)}>重新载入关联内容</button>}</div>{candidateContentStale && <p className="notice warning" role="status">关联内容已有新的编辑版本，当前表单仍保留。请先复制需保留的修改，再重新载入关联内容核对。</p>}{candidateConflict && <p className="notice warning" role="status">候选或主记录已变化，审核原因与人工输入仍保留。请先读取最新审核记录、核对原文；如要归并，重新选择主记录后再提交。</p>}<CandidateComparison key={`${asText(selectedSource.id)}:${draftContent.sourceRevisionId ?? "original"}`} item={selectedSource} draft={draftContent} revision={candidateReview?.revision} disabled={busy || readonly} onApply={applyAiDraft} /></>}
        {!candidateBlocked && <fieldset className="admin-editorial-form" disabled={busy || readonly} style={{border:0,padding:0,margin:0,minWidth:0}} aria-label="人工内容编辑" aria-describedby={error ? "admin-error" : undefined}><h3>人工编辑内容</h3><div className="admin-workflow-steps"><span className={`badge ${draftContent.expectedVersion && !contentDirty ? "good" : "warn"}`}>{draftContent.expectedVersion && !contentDirty ? "1 已保存编辑版本" : "1 编辑后保存草稿"}</span>{selectedSource && <span className={`badge ${candidateSourceReviewed ? "good" : "warn"}`}>{candidateSourceReviewed ? "2 本次内容已采纳" : "2 保存后采纳本次内容"}</span>}<span className="badge neutral">{contentStatus === "published" ? "已发布" : "最后提交审核与发布检查"}</span></div><p className="account-fine">来源主张保持“未实测”。修改已发布内容时先保存为草稿，现有公开版本会保留到下一次通过发布检查。</p>
          <label className="field">中文标题<input value={draftContent.title} maxLength={80} onChange={event => setDraftContent({ ...draftContent, title: event.target.value })} /></label><label className="field">页面 slug<input value={draftContent.slug} maxLength={120} onChange={event => setDraftContent({ ...draftContent, slug: event.target.value })} placeholder="用于页面地址的唯一标识" /></label>
          <div className="admin-form-grid"><label className="field">来源<select value={draftContent.sourceId} disabled={Boolean(selectedSource)} onChange={event => setDraftContent({ ...draftContent, sourceId: event.target.value })}>{catalog.sources.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label className="field">原文 URL<input type="url" value={draftContent.sourceUrl} readOnly={Boolean(selectedSource)} onChange={event => setDraftContent({ ...draftContent, sourceUrl: event.target.value })} /></label></div>
          <label className="field">摘要<textarea rows={3} value={draftContent.summary} onChange={event => setDraftContent({ ...draftContent, summary: event.target.value })} /></label><label className="field">变化事实<textarea rows={3} value={draftContent.changes} onChange={event => setDraftContent({ ...draftContent, changes: event.target.value })} /></label><div className="admin-form-grid"><label className="field">对应任务（可多选）<select multiple value={draftContent.taskIds} onChange={event => setDraftContent({ ...draftContent, taskIds: [...event.target.selectedOptions].map(item => item.value) })}>{catalog.tasks.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label><label className="field">相关产品（可多选）<select multiple value={draftContent.productIds} onChange={event => setDraftContent({ ...draftContent, productIds: [...event.target.selectedOptions].map(item => item.value) })}>{catalog.products.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label></div><label className="field">尝试步骤，每行一步<textarea rows={4} value={draftContent.steps.join("\n")} onChange={event => setDraftContent({ ...draftContent, steps: event.target.value.split("\n") })} /></label><label className="field">限制与未验证部分，每行一项<textarea rows={3} value={draftContent.limitations.join("\n")} onChange={event => setDraftContent({ ...draftContent, limitations: event.target.value.split("\n") })} /></label>
          <div className="account-actions"><button className="button secondary" disabled={busy || readonly} onClick={() => void saveContent("draft")}>保存草稿</button><button className="button secondary" disabled={busy || readonly || contentStatus !== "draft"} onClick={() => void saveContent("needs_review")}>提交审核</button><button className="button" disabled={busy || readonly || contentStatus !== "needs_review" || Boolean(selectedSource && !candidateSourceReviewed)} onClick={() => void saveContent("published")}><Check size={16} />检查并发布</button><button className="button ghost" disabled={busy || readonly || contentStatus !== "needs_review"} onClick={() => void saveContent("rejected")}>退回内容</button><button className="button ghost" disabled={busy || readonly || !contentHasPublicVersion} onClick={() => void saveContent("archived")}>撤回当前公开版本（保留草稿历史）</button></div>
        </fieldset>}
        {selectedSource && <section className="admin-review-box" aria-label="候选审核决定"><h3>来源审核决定</h3><p className="account-fine">采纳只绑定已保存草稿。退回、拒绝和归并都记录原因；归并保留原文，公开内容须先撤回再改变来源决定。</p>{selectedFixture && <p className="notice warning">当前为演示候选，可演练退回、拒绝与同环境归并，不能采纳为普通内容。</p>}{candidateHasPublicContent && <p className="notice warning">这条来源仍有有效公开内容。另存草稿不会撤回公开版本；先明确撤回，才能退回、拒绝或归并来源。</p>}<label className="field">审核原因（至少五个字）<textarea rows={3} value={candidateReason} maxLength={5000} onChange={event => setCandidateReason(event.target.value)} aria-describedby={error ? "admin-error" : undefined} /></label><div className="account-actions">{!candidateBlocked && <button className="button" disabled={busy || readonly || !candidateReview || candidateConflict || candidateReason.trim().length < 5 || !draftContent.expectedVersion || contentDirty || candidateContentStale || !["draft", "needs_review"].includes(contentStatus)} onClick={() => void reviewCandidate("accept")}><Check size={16} />采纳来源，绑定已保存草稿</button>}<button className="button secondary" disabled={busy || readonly || !candidateReview || candidateConflict || candidateReason.trim().length < 5 || candidateHasPublicContent} onClick={() => void reviewCandidate("return")}>退回待处理</button><button className="button ghost" disabled={busy || readonly || !candidateReview || candidateConflict || candidateReason.trim().length < 5 || candidateHasPublicContent} onClick={() => void reviewCandidate("reject")}>拒绝候选</button></div>
          <details className="admin-advanced"><summary>合并重复候选<ChevronDown size={15} /></summary><label className="field">保留为主记录的候选<select value={asText(mergeTarget?.id)} disabled={busy || candidateBusy} onChange={event => void chooseMergeTarget(event.target.value)}><option value="">先选择另一条同环境候选</option>{overview.sourceItems.filter(item => item.id !== selectedSource.id && object(item.body).environment === object(selectedSource.body).environment && !["rejected", "archived", "deduplicated"].includes(asText(item.status))).map(item => <option key={asText(item.id)} value={asText(item.id)}>{candidateAi(item)?.title || asText(item.id)} · {SOURCE_STATUS[asText(item.status)] ?? asText(item.status)}</option>)}</select></label>{mergeLoading && <p role="status" className="account-fine">正在读取主候选原文…</p>}{mergeTarget && <div className="admin-merge-preview"><strong>{candidateAi(mergeTarget)?.title || "主候选待起标题"}</strong><p className="account-fine">主记录版本：{shortDate(mergeTarget.updated_at)} · {asText(mergeTarget.canonical_url)}</p><details><summary>核对主记录原文</summary><pre tabIndex={0}>{asText(object(mergeTarget.body).originalText) || "原文未提供"}</pre></details></div>}<button className="button secondary" disabled={busy || readonly || !candidateReview || candidateConflict || !mergeTarget || candidateReason.trim().length < 5 || candidateHasPublicContent} onClick={() => void reviewCandidate("merge")}>记录重复关系并归并</button></details>
          <details className="admin-advanced"><summary>审核历史与关联来源<ChevronDown size={15} /></summary>{candidateReview?.history.length ? <ol className="admin-review-history">{candidateReview.history.map((entry, index) => <li key={asText(entry.id) || String(index)}><div><strong>{({accept:"采纳",return:"退回",reject:"拒绝",merge:"归并"} as Record<string,string>)[asText(entry.decision)] ?? asText(entry.decision)}</strong><span>{shortDate(entry.created_at)}</span></div><p>{asText(entry.reason)}</p><small>操作人：{asText(entry.actor_id)}{entry.target_item_id ? ` · 主记录：${asText(entry.target_item_id)}` : ""}</small></li>)}</ol> : <p className="account-fine">还没有审核决定。</p>}{candidateReview?.relatedItems.map((item, index) => <article className="admin-related-source" key={`${asText(item.id)}-${index}`}><span className="badge neutral">{item.direction === "outgoing" ? "归并到" : "重复来源"}</span><p>{asText(item.canonical_url)}</p><small>{asText(item.id)} · {SOURCE_STATUS[asText(item.status)] ?? asText(item.status)}</small></article>)}</details>
        </section>}
      </section> : <section className="panel admin-empty"><h2>{candidateBusy ? "正在读取候选审核材料" : "选一条候选，核对后再写"}</h2><p>先对照原文与 AI 草稿，再保存人工编辑和审核原因。采纳不等于发布。</p></section>}
    </div>}
    {area === "runs" && <><section className="panel admin-form"><details open={!overview.runs.length} className="admin-run-create"><summary>创建固定协议下的评测任务<ChevronDown size={16} /></summary><form aria-describedby={error ? "admin-error" : undefined} onSubmit={event => void createRun(event)}><div className="admin-form-grid"><label className="field">任务协议<select value={suiteId} onChange={event => chooseSuite(event.target.value)}>{catalog.suites.map(item => <option key={item.id} value={item.id}>{item.title} · v{item.version}</option>)}</select></label><label className="field">运行环境<select value={environment} onChange={event => setEnvironment(event.target.value as "fixture" | "live")}><option value="fixture">演示运行（不能变成实测证据）</option><option value="live">真实手工运行（需要真实输出）</option></select></label></div>{suite && <><p className="notice">协议 v{suite.version} · 每例最多 {suite.maxAttempts} 次尝试 · 时间上限 {suite.maxMinutes} 分钟 · 预算上限 {suite.maxCost} {suite.currency}</p><fieldset className="admin-checkboxes"><legend>参评对象</legend>{suite.candidates.map(item => <label key={item.id}><input type="checkbox" checked={candidateIds.includes(item.id)} onChange={event => setCandidateIds(event.target.checked ? [...candidateIds, item.id] : candidateIds.filter(id => id !== item.id))} /><span>{item.label}<small>{item.entry} · {item.plan} · {item.version}</small></span></label>)}</fieldset><fieldset className="admin-checkboxes"><legend>固定案例</legend>{suite.cases.map(item => <label key={item.id}><input type="checkbox" checked={caseIds.includes(item.id)} onChange={event => setCaseIds(event.target.checked ? [...caseIds, item.id] : caseIds.filter(id => id !== item.id))} /><span>{item.title}<small>{item.license}</small></span></label>)}</fieldset><label className="field admin-narrow">每案例重复次数<input type="number" min="1" max={suite.repetitions} value={repetitions} onChange={event => setRepetitions(Number(event.target.value))} /></label><p className="account-fine">重复运行不增加独立案例数。任务创建后由独立 worker 领取，网页不会伪造已开始或已完成。</p><button className="button" disabled={busy || readonly || !candidateIds.length || !caseIds.length}>创建任务<ArrowRight size={16} /></button></>}</form></details></section><div className="admin-split"><section className="panel"><h2>运行记录</h2>{!overview.runs.length && <p className="muted">没有运行记录。先创建任务，再启动 worker。</p>}<div className="admin-source-list">{overview.runs.map(run => <button className={`admin-record${run.id === runId ? " is-selected" : ""}`} key={run.id} onClick={() => chooseRun(run.id)}><span><strong>{catalog.suites.find(item => item.id === run.suiteId)?.title ?? run.suiteId}</strong><small>{run.candidateId} · {run.caseId} · 第 {run.repetition} 次</small><small>{JOB_STATUS[run.executionStatus] ?? run.executionStatus} · {RUN_STATUS[run.reviewStatus]}</small></span><span className={`badge ${run.environment === "fixture" ? "warn" : "neutral"}`}>{run.environment === "fixture" ? "演示" : "真实"}</span></button>)}</div></section>{selectedRun && runSuite ? <section className="panel admin-form"><div className="section-head"><h2>录入与复核</h2><EnvBadge environment={selectedRun.environment} /></div><p className="account-fine">{selectedRun.id} · 协议 v{selectedRun.suiteVersion} · {selectedRun.candidateId} · {selectedRun.caseId}</p><details className="admin-advanced"><summary>核对本次固定材料与规则<ChevronDown size={15} /></summary><pre>{runSuite.cases.find(item => item.id === selectedRun.caseId)?.input}</pre><p>允许人工作业：{runSuite.allowedHumanWork}</p><p>基线：{runSuite.baseline}</p></details><form aria-describedby={error ? "admin-error" : undefined} onChange={() => setOutputRedacted(false)} onSubmit={event => void saveResult(event)}><label className="field">原始输出<textarea rows={8} value={output} maxLength={100000} onChange={event => setOutput(event.target.value)} /></label><label className="field">失败、重试与卡点<textarea rows={3} value={failure} onChange={event => setFailure(event.target.value)} placeholder="没有观察到的部分写未知，不能补造运行经过。" /></label><div className="admin-form-grid admin-three"><label className="field">完整执行等待（秒）<input type="number" min="0" max="2592000" step="0.001" value={elapsed} onChange={event => setElapsed(event.target.value)} placeholder="未知留空" /></label><label className="field">人工操作与复核（分钟）<input type="number" min="0" max="100000" step="0.1" value={human} onChange={event => setHuman(event.target.value)} placeholder="未知留空" /></label><label className="field">按次费用（{selectedRun.currency}）<input type="number" min="0" step="0.0001" value={cost} onChange={event => setCost(event.target.value)} placeholder="未知留空" /></label></div><fieldset className="admin-gates"><legend>先核对硬门槛</legend>{runSuite.gates.map(gate => <label key={gate.id}><span><strong>{gate.title}</strong><small>{gate.rule}</small></span><select value={gates[gate.id] ?? "unknown"} onChange={event => setGates({ ...gates, [gate.id]: event.target.value as "pass" | "fail" | "unknown" })}><option value="unknown">未知 / 未检查</option><option value="pass">通过</option><option value="fail">失败</option></select></label>)}</fieldset><fieldset className="admin-score-fields"><legend>任务专属维度</legend>{runSuite.dimensions.map(dimension => <div key={dimension.id}><label className="field">{dimension.title} · 0–5 分 · 权重 {dimension.weight}%<input aria-label={`${dimension.title}分数（0至5）`} type="number" min="0" max="5" step="0.5" value={scores[dimension.id]?.value ?? ""} placeholder="未评留空" onChange={event => setScores({ ...scores, [dimension.id]: { value: event.target.value === "" ? null : Number(event.target.value), evidence: scores[dimension.id]?.evidence ?? "" } })} /></label><label className="field">一句话证据<textarea aria-label={`${dimension.title}评分依据`} rows={2} value={scores[dimension.id]?.evidence ?? ""} onChange={event => setScores({ ...scores, [dimension.id]: { value: scores[dimension.id]?.value ?? null, evidence: event.target.value } })} placeholder={dimension.anchor} /></label></div>)}</fieldset><label className="field">证据编号，逗号分隔<input value={evidenceIds} onChange={event => setEvidenceIds(event.target.value)} /></label><button className="button" type="submit" disabled={busy || readonly}>保存结果，等待复核</button></form><details className="admin-advanced"><summary><FileUp size={16} />上传有授权且已脱敏的证据</summary><form aria-describedby={error ? "admin-error" : undefined} onSubmit={event => void upload(event)}><label className="field">证据文件<input type="file" accept=".txt,.json,.csv,.pdf,.png,.jpg,.jpeg,.webp" onChange={event => setSelectedFile(event.target.files?.[0])} /></label><label className="field">使用许可与来源<input required value={license} onChange={event => setLicense(event.target.value)} placeholder="例如：本站原创合成材料与本次运行输出" /></label><label className="admin-check-line"><input type="checkbox" checked={redacted} onChange={event => setRedacted(event.target.checked)} />已核对脱敏与使用权限</label><p className="account-fine">文件先进入本站存储，不发送到外部模型。服务端校验类型、大小、哈希和访问权限。</p><button className="button secondary" disabled={busy || readonly || !selectedFile || !license.trim() || !redacted}>上传并加入编号</button></form></details><div className="admin-review-box"><h3>复核决定</h3>{resultDirty && <p className="notice warning" role="status">当前录入有未保存修改。请先保存结果，再确认或退回复核。</p>}<p className="account-fine">确认不等于无条件推荐。硬失败、证据缺失和演示结果不能绕过发布门槛；未评维度不会自动变成零分。</p><label className="field">复核依据<textarea rows={3} value={reviewReason} onChange={event => { setReviewReason(event.target.value); setOutputRedacted(false); }} /></label><label className="admin-check-line"><input type="checkbox" checked={outputRedacted} disabled={busy || readonly || resultDirty} onChange={event => setOutputRedacted(event.target.checked)} />已核对本次原始输出、失败记录、评分依据和复核理由，不含私人材料，拥有公开权限。</label><p className="account-fine">这是正文的独立确认。修改结果或复核理由后需重新核对；附件的脱敏确认不替代本项。</p><div className="account-actions"><button className="button" disabled={busy || readonly || resultDirty || !outputRedacted || reviewReason.trim().length < 5} onClick={() => void review("confirmed")}><Check size={16} />检查并确认</button><button className="button secondary" disabled={busy || readonly || resultDirty || reviewReason.trim().length < 5} onClick={() => void review("rejected")}><X size={16} />退回</button><Link className="text-link" href={`/evaluations/${runSuite.slug}`}>查看任务公开页<ArrowRight size={15} /></Link></div></div></section> : <section className="panel admin-empty"><h2>{selectedRun ? "这条运行的历史协议暂不可用" : "先选一条运行记录"}</h2><p>{selectedRun ? `需要冻结协议 v${selectedRun.suiteVersion} 才能继续录入和复核，不会用最新版替代。请先刷新或恢复对应协议。` : "原始输出、硬门槛、维度依据与复核操作在同一处核对。"}</p></section>}</div></>}
    {area === "protocols" && <><section className="panel admin-form"><div className="section-head"><div><h2>版本化评测协议</h2><p className="muted">已经冻结的协议不直接覆盖。修改生成新版本，旧结果保留原始口径。</p><p className="notice warning">协议 ID、标题、摘要、任务条件和参评版本属于公开元信息，请勿填写客户秘密或私人材料。固定提示词与完整用例材料默认私有，公开权限在下方单独审核。</p></div></div><label className="field">选择协议<select value={suiteId} onChange={event => chooseSuite(event.target.value)}>{catalog.suites.map(item => <option key={item.id} value={item.id}>{item.title} · v{item.version}</option>)}</select></label>{suite && <><dl className="admin-facts"><div><dt>冻结时间</dt><dd>{shortDate(suite.frozenAt)}</dd></div><div><dt>输入 / 输出</dt><dd>{suite.expectedFormat}</dd></div><div><dt>允许人工作业</dt><dd>{suite.allowedHumanWork}</dd></div><div><dt>权重总和</dt><dd>{suite.dimensions.reduce((sum, dimension) => sum + dimension.weight, 0)}%</dd></div></dl><textarea className="admin-json" aria-describedby={error ? "admin-error" : undefined} aria-label="新版本评测协议 JSON" rows={24} spellCheck={false} value={protocolBasis === undefined ? json({ ...suite, version: suite.version + 1, frozenAt: new Date().toISOString() }) : protocolJson} onChange={event => { setProtocolBasis(current => current ?? suite.version); setProtocolJson(event.target.value); }} /><p className="account-fine">本次编辑基于协议 v{protocolBasis ?? suite.version}，概览刷新不会替换这个基准。</p>{protocolConflict && <p className="notice warning" role="status">协议已更新，当前编辑仍保留。请先复制需要保留的修改，再重新载入。</p>}<div className="account-actions"><button className="button" disabled={busy || readonly || protocolConflict} onClick={() => void saveProtocolVersion()}>校验并保存新版本</button><button className="button secondary" disabled={busy} onClick={() => void reloadProtocol()}>重新载入协议<RefreshCw size={15} /></button></div></>}</section>
      <section className="panel admin-form"><h2>固定材料的公开权限</h2><p className="account-fine">按冻结协议版本单独核对提示词与完整用例材料（用例标题、许可、输入和预期输出）。公开权限不写回协议，不改变协议哈希与历史评测。只有管理员可以批准。</p><label className="field">载入一个冻结版本<select value={publicationDraft ? `${publicationDraft.suiteId}:${publicationDraft.suiteVersion}` : ""} onChange={event => choosePublication(event.target.value)}><option value="">选择版本后核对原始材料</option>{overview.publications?.suites.map(record => <option key={`${record.suiteId}:${record.suiteVersion}`} value={`${record.suiteId}:${record.suiteVersion}`}>{catalog.suites.find(item => item.id === record.suiteId)?.title ?? record.suiteId} · 协议 v{record.suiteVersion} · {record.materialsPublic ? "材料公开" : "材料私有"}</option>)}</select></label>
        {publicationDraft && <form onSubmit={event => void savePublication(event)} aria-describedby={error ? "admin-error" : undefined}><dl className="admin-facts"><div><dt>权限编辑版本</dt><dd>{publicationDraft.version} · {shortDate(publicationDraft.updatedAt)}</dd></div><div><dt>冻结协议哈希</dt><dd className="admin-hash">{publicationDraft.protocolHash}</dd></div></dl>{publicationConflict && <p className="notice warning" role="status">公开权限已被更新，当前选择与原因仍保留。请复制需要保留的内容，再重新载入核对。</p>}{publicationSuite ? <details className="admin-advanced"><summary>核对这个版本的原始固定材料<ChevronDown size={15} /></summary><h3>固定提示词</h3><pre tabIndex={0}>{publicationSuite.prompt}</pre>{publicationSuite.cases.map(testCase => <section key={testCase.id}><h3>{testCase.title}</h3><p className="account-fine">使用许可：{testCase.license}</p><h4>案例输入</h4><pre tabIndex={0}>{testCase.input}</pre><h4>预期输出</h4><pre tabIndex={0}>{testCase.expected}</pre></section>)}</details> : <p className="notice warning">缺少此版本的冻结原始材料，暂不能更改公开权限。</p>}<label className="admin-check-line"><input type="checkbox" checked={publicationDraft.materialsPublic} disabled={busy || readonly || session?.user?.role !== "admin"} onChange={event => setPublicationDraft({ ...publicationDraft, materialsPublic: event.target.checked })} />已核对本版本提示词与全部用例材料的授权、脱敏和公开范围，允许公开这些固定材料</label><label className="field">授权、脱敏与公开范围的核对依据<textarea rows={3} required minLength={5} maxLength={5000} value={publicationDraft.reason} onChange={event => setPublicationDraft({ ...publicationDraft, reason: event.target.value })} /></label><div className="account-actions"><button type="submit" className="button" disabled={busy || readonly || publicationConflict || !publicationSuite || session?.user?.role !== "admin" || publicationDraft.reason.trim().length < 5}>按当前版本保存公开权限</button><button type="button" className="button secondary" disabled={busy} onClick={() => void reloadPublication()}>重新载入公开设置<RefreshCw size={15} /></button></div></form>}
      </section></>}
    {area === "jobs" && <section className="panel"><div className="section-head"><div><h2>持久任务队列</h2><p className="account-fine">队列保存在数据库。任务由独立 worker 领取；离开本页面不会丢失。</p></div><label className="field">查看<select value={jobFilter} onChange={event => setJobFilter(event.target.value)}><option value="all">全部任务</option>{Object.entries(JOB_STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div><div className="table-wrap"><table className="data-table admin-table"><thead><tr><th scope="col">任务 / 环境</th><th scope="col">状态</th><th scope="col">尝试 / 租约</th><th scope="col">最近变化</th><th scope="col">操作</th></tr></thead><tbody>{overview.jobs.filter(job => jobFilter === "all" || job.status === jobFilter).map(job => <tr key={job.id}><td><strong>{job.kind}</strong><small>{job.id}</small><EnvBadge environment={job.environment} /></td><td>{JOB_STATUS[job.status]}{job.cancelRequested && job.status !== "cancelled" && <small>已请求取消，等待停止</small>}{job.error && <small className="admin-error-text">{job.error}</small>}</td><td>{job.attempts} / {job.maxAttempts}<small>{job.leaseUntil ? `租约至 ${shortDate(job.leaseUntil)}` : "尚无活动租约"}</small></td><td>{shortDate(job.updatedAt)}</td><td>{["queued", "running", "waiting_review"].includes(job.status) && !job.cancelRequested && <button className="button ghost" disabled={busy || readonly} onClick={() => void act(() => accountApi(`/api/admin/jobs/${encodeURIComponent(job.id)}/cancel`, { method: "POST", body: "{}" }), "已提交取消请求。队列状态会在 worker 确认停止后更新。")}>请求取消</button>}<details><summary>任务内容</summary><pre>{json(job.payload)}</pre></details></td></tr>)}</tbody></table></div>{!overview.jobs.length && <p className="account-empty">尚无后台任务。可从来源或评测区创建。</p>}<div className="notice"><strong>本地 worker</strong><p>在已初始化的项目目录中执行 <code>npm run worker -- --once</code> 领取一次任务，或 <code>npm run worker</code> 持续处理。当前页面的“刷新”只读取状态，不假装执行任务。</p></div></section>}
    {area === "entities" && <section className="panel admin-form"><h2>产品、方法与 Skill 资料</h2><p className="muted">使用统一实体维护交叉链接。关键断言需要出处或明确标为未验证。</p><div className="admin-form-grid"><label className="field">实体类型<select value={entityKind} onChange={event => { if (entityJson !== entityOriginal && !window.confirm("切换类型会替换未保存的实体资料。确定继续吗？")) return; setEntityKind(event.target.value); setEntityJson(""); setEntityOriginal(""); setEntityBasis(undefined); setEntityConflict(false); }}><option value="method">方法</option><option value="product">产品</option><option value="skill">Skill</option><option value="task">任务</option><option value="scenario">场景</option></select></label><label className="field">从现有条目开始<select value={entityBasis?.kind === entityKind ? entityBasis.id : ""} onChange={event => openEntity(overview, entityKind, event.target.value)}><option value="">选择一个条目</option>{(entityKind === "method" ? catalog.methods : entityKind === "product" ? catalog.products : entityKind === "skill" ? catalog.skills : entityKind === "task" ? catalog.tasks : catalog.scenarios).map(item => <option key={item.id} value={item.id}>{"name" in item ? item.name : item.title}</option>)}</select></label></div><label className="field admin-narrow">保存状态<select value={entityStatus} onChange={event => setEntityStatus(event.target.value as "draft" | "published")}><option value="draft">草稿，不公开</option><option value="published">校验后发布</option></select></label>{overview.entityDrafts?.length ? <details className="admin-advanced"><summary>继续已有编辑草稿<ChevronDown size={15} /></summary>{overview.entityDrafts.map((item, index) => <button key={asText(item.id) || String(index)} className="admin-record" onClick={() => openEntity(overview, asText(item.kind) || "method", asText(item.entity_id) || asText(item.entityId))}><span><strong>{asText(item.entity_id) || asText(item.entityId)}</strong><small>{asText(item.kind)} · 版本 {asText(item.version)} · {asText(item.status)}</small></span></button>)}</details> : null}<textarea className="admin-json" aria-describedby={error ? "admin-error" : undefined} aria-label="实体资料 JSON" rows={25} spellCheck={false} value={entityJson} onChange={event => setEntityJson(event.target.value)} placeholder="选择一个条目，修改后交给服务端校验" /><p className="account-fine">编辑版本：{entityBasis ? `${entityBasis.kind}:${entityBasis.id} · ${entityBasis.version}` : "新实体或尚未载入；现有实体请先从列表选择"}。刷新不会自动推进本表单的编辑版本。</p>{entityConflict && <p className="notice warning" role="status">实体已有新版本，输入仍保留。请先复制需保留的内容，再重新载入核对。</p>}<div className="account-actions"><button className="button" disabled={busy || readonly || !entityJson.trim() || entityConflict} onClick={() => void saveEntity()}>校验并保存资料</button><button className="button secondary" disabled={busy || !entityBasis} onClick={() => void reloadEntity()}>重新载入当前实体<RefreshCw size={15} /></button></div></section>}
    {openedAreas.includes("catalog") && <Activity mode={area === "catalog" ? "visible" : "hidden"}><CatalogOperations readOnly={readonly} /></Activity>}
    {openedAreas.includes("maintenance") && <Activity mode={area === "maintenance" ? "visible" : "hidden"}><MaintenanceOperations readOnly={readonly} /></Activity>}
    {openedAreas.includes("source-health") && <Activity mode={area === "source-health" ? "visible" : "hidden"}><SourceHealthOperations readOnly={readonly} tasks={catalog.tasks.map(task => ({ id: task.id, label: task.title }))} products={catalog.products.map(product => ({ id: product.id, label: product.name }))} onOpenContent={openRevisionContent} onDirtyChange={trackRevisionDirty} /></Activity>}
    {area === "audit" && <section className="panel"><h2>变更与复核记录</h2><p className="account-fine">记录实际操作身份与版本变化；同一人执行和复核不会显示成两个独立评委。</p>{overview.audit.length ? <div className="admin-audit-list">{overview.audit.map((entry, index) => <details key={asText(entry.id) || String(index)}><summary><strong>{asText(entry.action) || asText(entry.kind) || "变更记录"}</strong><span>{shortDate(entry.createdAt ?? entry.created_at)}</span></summary><pre>{json(entry)}</pre></details>)}</div> : <p className="account-empty">还没有记录到编辑或审核操作。</p>}</section>}
  </div>;
}

