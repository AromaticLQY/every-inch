import type { User } from "@/lib/domain";
import { STATIC } from "../lib/mode.ts";

export interface SessionInfo { user: User | null; readOnly: boolean; mode: "local" | "preview"; }
export class AccountApiError extends Error {
  status: number;
  code: string;
  requestId?: string;
  details?: unknown;
  constructor(message: string, status: number, code: string, requestId?: string, details?: unknown) { super(message); this.status = status; this.code = code; this.requestId = requestId; this.details = details; }
}
export interface AccountRequestOptions extends RequestInit { timeoutMs?: number; }
export async function accountApi<T>(path: string, options: AccountRequestOptions = {}): Promise<T> {
  // 静态版没有账号，收藏和记录都在自己的浏览器里，不用去问。
  if (STATIC) { if (path === "/api/auth/session") return { user: null, readOnly: true, mode: "preview" } satisfies SessionInfo as T; throw new AccountApiError("这个版本没有账号，记录都存在你的浏览器里。", 404, "NOT_FOUND"); }
  const { timeoutMs = 30_000, signal: callerSignal, ...requestOptions } = options;
  const controller = new AbortController();
  let timedOut = false;
  const cancel = () => controller.abort();
  if (callerSignal?.aborted) controller.abort();
  else callerSignal?.addEventListener("abort", cancel, { once: true });
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, Math.max(10, Math.min(120_000, Number.isFinite(timeoutMs) ? timeoutMs : 30_000)));
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData)) headers.set("Content-Type", "application/json");
  try {
    if (controller.signal.aborted) throw new DOMException("Aborted", "AbortError");
    const response = await fetch(path, { ...requestOptions, signal: controller.signal, headers, credentials: "same-origin", cache: "no-store" });
    const value: unknown = await response.json().catch(error => { if (controller.signal.aborted) throw error; return null; });
    const record = value && typeof value === "object" ? value as Record<string, unknown> : {};
    if (!response.ok) {
      const error = record.error && typeof record.error === "object" ? record.error as Record<string, unknown> : {};
      throw new AccountApiError(typeof error.message === "string" ? error.message : "暂时没有完成操作，输入仍保留。", response.status, typeof error.code === "string" ? error.code : "REQUEST_FAILED", typeof error.request_id === "string" ? error.request_id : undefined, error.details);
    }
    if (!("data" in record)) throw new AccountApiError("没有收到完整的服务响应，输入仍保留。", response.status, "INVALID_RESPONSE");
    return record.data as T;
  } catch (error) {
    if (error instanceof AccountApiError) throw error;
    if (timedOut) throw new AccountApiError("请求等待超时，输入仍保留。保存是否完成尚未确认，请先读取最新记录；系统不会自动重复提交。", 0, "REQUEST_TIMEOUT");
    if (controller.signal.aborted) throw new AccountApiError("已停止等待响应，当前编辑内容仍保留。保存结果请读取最新记录确认。", 0, "REQUEST_ABORTED");
    throw new AccountApiError("网络请求未完成，输入仍保留。请先读取最新记录，再重试保存。", 0, "NETWORK_ERROR");
  } finally {
    clearTimeout(timer);
    callerSignal?.removeEventListener("abort", cancel);
  }
}
const FIELD_NAMES: Record<string, string> = { email: "邮箱", password: "密码", methodId: "方法", methodVersion: "方法版本", status: "状态", conditions: "使用条件", minutes: "实际用时", result: "试用结果", sourceUrl: "原文链接", sourceId: "来源", sourceItemId: "来源候选", slug: "页面标识", title: "标题", summary: "摘要", taskIds: "关联任务", changes: "变化事实", steps: "步骤", limitations: "限制", evidenceIds: "证据编号", output: "原始输出", cost: "费用", gates: "硬门槛", scores: "维度评分", license: "使用许可", redacted: "附件脱敏状态", outputRedacted: "结果正文脱敏", materialsPublic: "固定材料公开权限", reason: "审核依据", mergeIntoId: "主候选", targetExpectedUpdatedAt: "主候选版本", suiteVersion: "协议版本", expectedVersion: "编辑版本", expectedUpdatedAt: "记录版本" };
export function accountError(error: unknown) {
  if (error instanceof SyntaxError) return "JSON 格式不正确，编辑内容仍保留。请检查逗号、引号和括号。";
  if (error instanceof AccountApiError && Array.isArray(error.details)) {
    const fields = [...new Set(error.details.flatMap(item => {
      if (!item || typeof item !== "object" || typeof item.path !== "string") return [];
      const name = item.path.split(".")[0]; return FIELD_NAMES[name] ? [FIELD_NAMES[name]] : [];
    }))];
    if (fields.length) return `${error.message}需要核对：${fields.join("、")}。输入仍保留。`;
  }
  return error instanceof Error ? error.message : "操作未完成，可以再试一次。";
}
export function downloadJson(name: string, value: unknown) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }));
  const link = document.createElement("a"); link.href = url; link.download = name; link.click(); URL.revokeObjectURL(url);
}

