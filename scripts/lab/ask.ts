import { randomUUID } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { isRun, questionOf, type LabRun } from "./score.ts";
import type { LabTask } from "./tasks.ts";

/** 阿里云百炼，北京地域。一把密钥能问下面几家；每个型号新用户送 100 万 token，2026-12-15 在官方价格页核对。 */
export const BAILIAN = "https://dashscope.aliyuncs.com/compatible-mode/v1";
export const MODELS: { tool: string; model: string }[] = [
  { tool: "千问", model: "qwen4-max" },
  { tool: "Kimi", model: "kimi-k3.1-pro" },
  { tool: "DeepSeek", model: "deepseek-v4-pro-0813" },
  { tool: "智谱清言", model: "glm-5.4" },
];
export type Reply = { answer: string; tokens: number; finish: string };

/** 流式返回里只收正式回答，思考过程不算。 */
export function readStream(text: string): Reply {
  const reply: Reply = { answer: "", tokens: 0, finish: "" };
  for (const line of text.split(/\r?\n/)) {
    if (!line.startsWith("data:")) continue;
    const body = line.slice(5).trim(); if (!body || body === "[DONE]") continue;
    const data = JSON.parse(body) as { choices?: { delta?: { content?: string | null }; finish_reason?: string | null }[]; usage?: { total_tokens?: number } | null };
    reply.answer += data.choices?.[0]?.delta?.content ?? "";
    reply.finish = data.choices?.[0]?.finish_reason ?? reply.finish;
    reply.tokens = data.usage?.total_tokens ?? reply.tokens;
  }
  return reply;
}
/** 每家条件一样：新对话、只发这道题、打开思考、别的全用默认。出错只报状态和错误码，不带出密钥。 */
export async function ask(task: LabTask, model: string, key: string, base = BAILIAN): Promise<Reply> {
  const response = await fetch(`${base}/chat/completions`, { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, signal: AbortSignal.timeout(15 * 60_000),
    body: JSON.stringify({ model, messages: [{ role: "user", content: questionOf(task) }], enable_thinking: true, stream: true, stream_options: { include_usage: true } }) });
  const text = await response.text();
  if (!response.ok) { let code = ""; try { const data = JSON.parse(text) as { error?: { code?: string }; code?: string }; code = data.error?.code ?? data.code ?? ""; } catch { /* 不是 JSON 就只报状态 */ }
    throw new Error(/FreeTierOnly/.test(code) ? "免费额度用完了，已经停下，没有扣费" : `接口回了 ${response.status}${code ? `（${code}）` : ""}`); }
  const reply = readStream(text);
  if (!reply.answer.trim()) throw new Error("接口没给出回答"); if (reply.finish === "length") throw new Error("回答写到一半被截断了，不算");
  return reply;
}
export function save(folder: string, task: LabTask, tool: string, model: string, reply: Reply, at = new Date()): LabRun {
  const run: LabRun = { id: randomUUID(), task: task.id, tool, model, plan: "api", at: at.toISOString(), answer: reply.answer };
  mkdirSync(folder, { recursive: true }); writeFileSync(join(folder, `run-${run.id}.json`), JSON.stringify({ ...run, tokens: reply.tokens }, null, 1), "utf8");
  return run;
}
export function readRunsIn(folder: string): LabRun[] {
  let names: string[] = []; try { names = readdirSync(folder).filter(name => /^run-[0-9a-f-]{36}\.json$/.test(name)); } catch { return []; }
  return names.flatMap(name => { try { const run: unknown = JSON.parse(readFileSync(join(folder, name), "utf8")); return isRun(run) ? [run] : []; } catch { return []; } });
}
