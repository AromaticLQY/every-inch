import { randomUUID } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { isRun, questionOf, type LabRun } from "./score.ts";
import type { LabTask } from "./tasks.ts";

/**
 * 阿里云百炼，北京地域。一把密钥能问下面几家。型号、价格和额度 2026-12-28 在官方页核对：
 * 每个型号送 100 万 token，从开通、型号发布或申请通过那天算起，90 天有效。“免费额度用完即停”默认是关的，要在电脑上的控制台自己开。
 * price 是每百万 token 的输入、输出标价（元），有忙闲时的取忙时。只用来估最多花多少。
 */
export const BAILIAN = "https://dashscope.aliyuncs.com/compatible-mode/v1";
export const MODELS: { tool: string; model: string; price: [number, number] }[] = [
  { tool: "千问", model: "qwen4-max", price: [10, 30] },
  { tool: "Kimi", model: "kimi-k3.1-pro", price: [13, 68] },
  { tool: "DeepSeek", model: "deepseek-v4-pro-0813", price: [9, 27] },
  { tool: "智谱清言", model: "glm-5.4", price: [8, 28] },
];
export type Reply = { answer: string; tokens: number; /** 发出去的、收回来的，收回来的含思考过程。 */ sent: number; got: number; finish: string };
/** 假设一点免费额度都没有，这次要花多少元。 */
export const costOf = (model: string, reply: Pick<Reply, "sent" | "got">): number => { const price = MODELS.find(item => item.model === model)?.price ?? [0, 0]; return (reply.sent * price[0] + reply.got * price[1]) / 1_000_000; };

/** 流式返回里只收正式回答，思考过程不算。 */
export function readStream(text: string): Reply {
  const reply: Reply = { answer: "", tokens: 0, sent: 0, got: 0, finish: "" };
  for (const line of text.split(/\r?\n/)) {
    if (!line.startsWith("data:")) continue;
    const body = line.slice(5).trim(); if (!body || body === "[DONE]") continue;
    const data = JSON.parse(body) as { choices?: { delta?: { content?: string | null }; finish_reason?: string | null }[]; usage?: { total_tokens?: number; prompt_tokens?: number; completion_tokens?: number } | null };
    reply.answer += data.choices?.[0]?.delta?.content ?? "";
    reply.finish = data.choices?.[0]?.finish_reason ?? reply.finish;
    reply.tokens = data.usage?.total_tokens ?? reply.tokens;
    reply.sent = data.usage?.prompt_tokens ?? reply.sent;
    reply.got = data.usage?.completion_tokens ?? reply.got;
  }
  return reply;
}
/** 只问接口“我能用哪些型号”，不发题，不花 token。钥匙不对时说清楚是哪种不对。 */
export async function check(key: string, base = BAILIAN): Promise<{ model: string; listed: boolean }[]> {
  const response = await fetch(`${base}/models`, { headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(30_000) });
  if (response.status === 401) throw new Error("钥匙不对：接口不认。看看是不是没复制全，或者不是北京地域的"); if (!response.ok) throw new Error(`接口回了 ${response.status}`);
  const names = new Set(((await response.json()) as { data?: { id?: string }[] }).data?.map(item => item.id) ?? []);
  return MODELS.map(({ model }) => ({ model, listed: names.has(model) }));
}
/** 每家条件一样：新对话、只发这道题、打开思考、别的全用默认。出错只报状态和错误码，不带出密钥。 */
export async function ask(task: LabTask, model: string, key: string, base = BAILIAN): Promise<Reply> {
  const response = await fetch(`${base}/chat/completions`, { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, signal: AbortSignal.timeout(15 * 60_000),
    body: JSON.stringify({ model, messages: [{ role: "user", content: questionOf(task) }], enable_thinking: true, stream: true, stream_options: { include_usage: true } }) });
  const text = await response.text();
  if (!response.ok) { let code = ""; try { const data = JSON.parse(text) as { error?: { code?: string }; code?: string }; code = data.error?.code ?? data.code ?? ""; } catch { /* 不是 JSON 就只报状态 */ }
    throw new Error(/FreeTierOnly/.test(code) ? "免费额度用完了，已经停下，没有扣费" : `接口回了 ${response.status}${code ? `（${code}）` : ""}`); }
  const reply = readStream(text);
  if (!reply.answer.trim()) throw new Error("接口没给出回答"); if (reply.finish === "length") throw new Error("回答写到一半被截断了，不算"); if (reply.finish !== "stop") throw new Error("连接半路断了，回答不全，不算");
  return reply;
}
export function save(folder: string, task: LabTask, tool: string, model: string, reply: Reply, at = new Date()): LabRun {
  const run: LabRun = { id: randomUUID(), task: task.id, tool, model, plan: "api", at: at.toISOString(), answer: reply.answer };
  mkdirSync(folder, { recursive: true }); writeFileSync(join(folder, `run-${run.id}.json`), JSON.stringify({ ...run, tokens: reply.tokens }, null, 1), "utf8");
  return run;
}
/** 每家每题要凑够 times 次，已经存下来的不重问：断了再跑同一条命令，只补缺的。 */
export function missing(runs: LabRun[], tasks: LabTask[], list: { tool: string; model: string }[], times: number) {
  const jobs = tasks.flatMap(task => list.flatMap(({ tool, model }) => { const have = runs.filter(run => run.task === task.id && run.model === model).length; return Array.from({ length: Math.max(0, times - have) }, (_, i) => ({ task, tool, model, round: have + i + 1 })); }));
  return jobs.sort((a, b) => a.round - b.round);
}
export function readRunsIn(folder: string): LabRun[] {
  let names: string[] = []; try { names = readdirSync(folder).filter(name => /^run-[0-9a-f-]{36}\.json$/.test(name)); } catch { return []; }
  return names.flatMap(name => { try { const run: unknown = JSON.parse(readFileSync(join(folder, name), "utf8")); return isRun(run) ? [run] : []; } catch { return []; } });
}
