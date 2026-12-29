import { testOf } from "./arena-tests.ts";
import type { Ask } from "./ask.ts";
import type { Commercial } from "./domain.ts";
import { MAKERS, productName } from "./makers.ts";
import type { BoardFile } from "./model-types.ts";

/** “帮我挑”的算法。只用公开成绩和核过的条件，不掺我们的喜好；每一步都能在页面上看见。 */
export type Way = "app" | "api";
export interface Needs { tasks: string[]; /** 最要紧的那件算双份。 */ star: string | null; way: Way; home: boolean; free: boolean; sell: boolean; /** 一份活最多花几美元，0 是不限。 */ cap: number; open: boolean; long: boolean; }
/** 一个产品核过的条件，按产品名找。同一家写字和画图可能是两个产品。没核过就是 null，不猜。 */
export interface Fact { key: string; free: boolean | null; commercial: Commercial | null; pricing: string | null; }
export interface Slim { slug: string; name: string; org: string; open: boolean; context: number | null; cost: number | null; }
export interface Mark { model: string; score: number; low: number; high: number; /** 第一名算 100，排在正中间的算 50，其余按差距折算。 */ points: number; place: number; /** 和第一名分不出高下。 */ top: boolean; }
export interface Entrant { id: string; org: string; name: string; /** 用到的产品，写字的和画图的可能是两个。 */ names: string[]; home: boolean; unsure?: true; marks: (Mark | null)[]; /** 几件事按轻重平均。缺一件就不算总分。 */ total: number | null; missing: string[]; /** 每一件都和领先的那家分不出高下。 */ tied: boolean; /** 不符合哪几条。 */ stops: string[]; model?: Slim; }
export const MOST_TASKS = 3;
/** 常见的几种活，各拆成哪几项成绩来看。 */
export const PRESETS: { label: string; tasks: string[] }[] = [
  { label: "写材料和汇报", tasks: ["writing", "business", "orders"] },
  { label: "查资料写报告", tasks: ["search", "long", "writing"] },
  { label: "看合同、问政策", tasks: ["law", "long", "orders"] },
  { label: "认票据、看报表", tasks: ["ocr", "diagram", "visionzh"] },
  { label: "陪孩子学习", tasks: ["homework", "maths", "science"] },
  { label: "做网页和小工具", tasks: ["webdev", "coding", "agentcode"] },
  { label: "画图做海报", tasks: ["image", "poster", "lettering"] },
  { label: "做短视频", tasks: ["video", "animate"] },
];
export const CAPS: [number, string][] = [[0, "不限"], [5, "5 美元以内"], [2, "2 美元以内"], [1, "1 美元以内"], [.3, "0.3 美元以内"]];
export const NEED_KEYS = ["for", "star", "way", "home", "free", "sell", "open", "long", "cap"] as const;
export function readNeeds(ask: Ask): Needs {
  const one = (key: typeof NEED_KEYS[number]) => ask(key)[0] ?? "", asked = [...new Set(one("for").split(","))].filter(id => testOf(id)).slice(0, MOST_TASKS), tasks = asked.length ? asked : PRESETS[0].tasks, cap = Number(one("cap"));
  return { tasks, star: tasks.includes(one("star")) ? one("star") : null, way: one("way") === "api" ? "api" : "app", home: one("home") === "1", free: one("free") === "1", sell: one("sell") === "1", open: one("open") === "1", long: one("long") === "1", cap: CAPS.some(([value]) => value === cap) ? cap : 0 };
}

const middle = (values: number[]) => { const list = [...values].sort((a, b) => a - b), half = list.length >> 1; return list.length % 2 ? list[half] : (list[half - 1] + list[half]) / 2; };
interface Raw { id: string; org: string; model: string; score: number; low: number; high: number; }
function grade(rows: Raw[]): Map<string, Mark> {
  if (!rows.length) return new Map();
  const sorted = [...rows].sort((a, b) => b.score - a.score), top = sorted[0], mid = middle(rows.map(row => row.score)), room = Math.max(1e-9, top.score - mid);
  return new Map(sorted.map((row, index) => [row.id, { model: row.model, score: row.score, low: row.low, high: row.high, points: Math.max(0, 100 - 50 * (top.score - row.score) / room), place: index + 1, top: row.high >= top.low }]));
}
/** 在网页上用，比的是每家最好的那款；接进程序，比的是具体型号。 */
function field(file: BoardFile, way: Way, slims: Map<string, Slim>): Raw[] {
  if (way === "api") return Object.entries(file.models).flatMap(([slug, vote]) => { const slim = slims.get(slug); return slim ? [{ id: slug, org: slim.org, model: slim.name, score: vote[0], low: vote[1], high: vote[2] }] : []; });
  const best = new Map<string, Raw>();
  for (const [model, org, score, low, high] of file.part.rows) if (!best.has(org) || best.get(org)!.score < score) best.set(org, { id: org, org, model, score, low, high });
  return [...best.values()];
}
function stops(org: string, names: string[], slim: Slim | undefined, needs: Needs, facts: Record<string, Fact>): string[] {
  const list: string[] = [], say = (name: string, text: string) => list.push(names.length > 1 ? `${name}${text}` : text);
  if (needs.home && !MAKERS[org].home) list.push(MAKERS[org].unsure ? "国内能不能直接用，我们没核到" : "在国内要额外条件才能用");
  if (needs.way === "app") for (const name of names) {
    const fact = facts[name];
    if (needs.free && fact?.free !== true) say(name, fact?.free === false ? "没有免费版" : "有没有免费版，我们没核到");
    if (needs.sell && !["yes", "yours", "paid"].includes(fact?.commercial ?? "")) say(name, fact?.commercial === "no" ? "的协议写着非商用".slice(names.length > 1 ? 0 : 1) : "能不能商用没写清楚，或者我们没核到");
  } else if (slim) {
    if (needs.cap && (slim.cost === null || slim.cost > needs.cap)) list.push(slim.cost === null ? "没查到官网价" : "超出预算");
    if (needs.open && !slim.open) list.push("不能自己装");
    if (needs.long && (slim.context ?? 0) < 1000000) list.push("一次读不了 100 万");
  }
  return list;
}
export interface Answer { /** 合条件、成绩也齐的，好的在前。 */ ranked: Entrant[]; /** 合条件，但有一件事没上榜。 */ partial: Entrant[]; /** 成绩不错，被条件挡在外面的。 */ blocked: Entrant[]; }
export function choose(needs: Needs, files: Record<string, BoardFile>, facts: Record<string, Fact>, models: Slim[]): Answer {
  const slims = new Map(models.map(item => [item.slug, item])), tasks = needs.tasks.filter(id => files[id]), sheets = tasks.map(id => grade(field(files[id], needs.way, slims))), weight = tasks.map(id => id === needs.star ? 2 : 1);
  const ids = [...new Set(sheets.flatMap(sheet => [...sheet.keys()]))];
  const all = ids.map((id): Entrant => {
    const model = slims.get(id), org = model?.org ?? id, marks = sheets.map(sheet => sheet.get(id) ?? null), full = marks.every(mark => mark !== null);
    const names = [...new Set(tasks.filter((_, index) => marks[index]).map(task => productName(org, testOf(task)!.medium)))];
    return { id, org, names, name: model?.name ?? names.join(" 加 "), home: MAKERS[org].home, ...(MAKERS[org].unsure && { unsure: true as const }), marks, total: full && tasks.length ? marks.reduce((sum, mark, index) => sum + mark!.points * weight[index], 0) / weight.reduce((a, b) => a + b, 0) : null, missing: tasks.filter((_, index) => !marks[index]), tied: false, stops: stops(org, names, model, needs, facts), model };
  });
  const order = (a: Entrant, b: Entrant) => b.total! - a.total!, ranked = all.filter(item => item.total !== null && !item.stops.length).sort(order), lead = ranked[0];
  const mean = (item: Entrant) => { const known = item.marks.flatMap(mark => mark ? [mark.points] : []); return known.reduce((sum, points) => sum + points, 0) / known.length; };
  return {
    ranked: ranked.map(item => ({ ...item, tied: item.marks.every((mark, index) => mark!.high >= lead.marks[index]!.low) })),
    partial: all.filter(item => item.total === null && !item.stops.length).sort((a, b) => a.missing.length - b.missing.length || mean(b) - mean(a)),
    blocked: all.filter(item => item.total !== null && item.stops.length).sort(order),
  };
}
/** 一句话说清为什么是它。 */
export function because(item: Entrant, tasks: string[]): string {
  const parts = item.marks.flatMap((mark, index) => mark ? [{ label: testOf(tasks[index])!.label, mark }] : []), top = parts.filter(part => part.mark.top), rest = parts.filter(part => !part.mark.top);
  const list = (names: string[]) => names.map(name => `“${name}”`).join("、");
  if (!rest.length) return parts.length === 1 ? `${list([parts[0].label])}这件事，它在第一梯队。` : `${list(parts.map(part => part.label))}${parts.length === 2 ? "两" : "三"}件事，它都在第一梯队。`;
  return `${top.length ? `${list(top.map(part => part.label))}在第一梯队，` : ""}${rest.map(part => `${list([part.label])}排第 ${part.mark.place}`).join("，")}。`;
}
/** 价格说明里写没写免费。写得含糊的不算有。 */
export const isFree = (pricing: string | null): boolean | null => !pricing ? null : /没有免费版|只有一次性的试用/.test(pricing) ? false : /免费/.test(pricing) ? true : null;
