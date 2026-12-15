import { ARENA } from "../../content/arena.data.ts";
import { TESTS, type ArenaTest } from "./arena-tests.ts";
import { MAKERS, productName } from "./makers.ts";

/** 榜上的一款模型，换成普通人认识的产品名。 */
export interface Entry { model: string; org: string; product: string; company: string; home: boolean; score: number; low: number; high: number; votes: number; /** 没查到官方报价就是 undefined。 */ price?: { input: number; output: number; context: number }; }
export interface Placed extends Entry { /** 误差算进去以后，最好能排第几、最差第几。 */ from: number; to: number; /** 和第一名分不出高下。 */ top: boolean; }
export interface Sheet { test: ArenaTest; date: string; total: number; entries: Entry[]; }

export const FETCHED = ARENA.fetchedAt;
export const SHEETS: Sheet[] = TESTS.flatMap(test => {
  const found = ARENA.tests.find(item => item.id === test.id);
  return found ? [{ test, date: found.date, total: found.total, entries: found.rows.map(([model, org, score, low, high, votes]) => ({ model, org, product: productName(org, test.medium), company: MAKERS[org].company, home: MAKERS[org].home, score, low, high, votes, price: ARENA.prices[model] })) }] : [];
});
export const sheetOf = (id: string): Sheet | undefined => SHEETS.find(item => item.test.id === id);

const byScore = (a: Entry, b: Entry) => b.score - a.score;
export function bestOfEach(entries: Entry[]): Entry[] {
  const seen = new Set<string>();
  return [...entries].sort(byScore).filter(item => { if (seen.has(item.org)) return false; seen.add(item.org); return true; });
}
/** 误差范围碰不到一起，才算真的分出了高下。 */
export function place(entries: Entry[]): Placed[] {
  const rows = [...entries].sort(byScore), lead = rows[0];
  return rows.map(row => ({ ...row, from: 1 + rows.filter(other => other.low > row.high).length, to: rows.filter(other => other === row || other.high >= row.low).length, top: row.high >= lead.low }));
}
export const placeText = (row: Placed) => row.from === row.to ? String(row.from) : `${row.from}–${row.to}`;
/** 分数差换成大白话：和它放在一起盲选，一百次里大约被选中几次。只对投票打出来的分数成立。 */
export const chance = (score: number, other: number) => Math.round(100 / (1 + Math.pow(10, (other - score) / 400)));
/** 一份固定的活：读 100 万 token、写 10 万 token，按官网接口价要多少美元。思考过程也算输出，真用起来会更贵。 */
export const jobCost = (price: { input: number; output: number }) => price.input + price.output / 10;
export const money = (value: number) => `$${value < 1 ? value.toFixed(2) : value < 10 ? value.toFixed(1).replace(/\.0$/, "") : Math.round(value)}`;
/** 同样的钱里没有更好的，同样的分里没有更便宜的。把这些点连起来就是划算线。 */
export function bargains<T extends { score: number; cost: number }>(points: T[]): T[] {
  const beaten = (point: T) => points.some(other => other !== point && other.cost <= point.cost && other.score >= point.score && (other.cost < point.cost || other.score > point.score));
  return points.filter(point => !beaten(point)).sort((a, b) => a.cost - b.cost);
}

const startsLatin = (text: string) => /^[A-Za-z0-9]/.test(text), endsLatin = (text: string) => /[A-Za-z0-9]$/.test(text);
/** 中文和英文挨着时空一格。 */
export const glue = (...parts: string[]) => parts.filter(Boolean).reduce((text, part) => text + (text && ((endsLatin(text) && /^[一-鿿]/.test(part)) || (/[一-鿿]$/.test(text) && startsLatin(part))) ? " " : "") + part, "");
/** 名字里自带“和”的（海报和商品图），全用顿号隔开，免得读串。 */
export const joinNames = (names: string[]) => names.some(name => name.includes("和")) ? names.join("、") : names.length < 2 ? names.join("") : glue(names.slice(0, -1).join("、"), "和", names[names.length - 1]);
/** 一句结论。分不出高下就直说，不硬挑一个第一。 */
export function verdict(rows: Placed[]): string {
  const top = [...new Set(rows.filter(row => row.top).map(row => row.product))];
  return top.length === 1 ? glue(top[0], "领先") : top.length <= 3 ? glue(joinNames(top), "分不出高下") : `前 ${top.length} 家分不出高下`;
}
/** 国内不用额外条件就能打开的，谁最靠前，离第一名多远。 */
export function homeLine(sheet: Sheet): string | null {
  const all = place(bestOfEach(sheet.entries)), home = place(bestOfEach(sheet.entries.filter(item => item.home)));
  if (!home.length || all[0].home) return null;
  const names = home.filter(row => row.top).slice(0, 3).map(row => row.product), tied = all.find(row => row.org === home[0].org)?.top;
  const far = tied ? "和第一名也分不出高下" : sheet.test.how === "vote" ? glue("和", all[0].product, `放在一起盲选，一百次里大约被选中 ${chance(home[0].score, all[0].score)} 次`) : `比第一名低 ${Math.round(all[0].score - home[0].score)} 分`;
  return `${glue("国内直接能用的，", joinNames(names), "最靠前，")}${far}。`;
}
/** 两家在同一个项目里，误差算进去以后谁更好。 */
export const better = (a: Entry, b: Entry): "a" | "b" | null => a.low > b.high ? "a" : b.low > a.high ? "b" : null;

/** 工具库里的产品，对应榜上的哪家公司。 */
export const ORG_OF: Record<string, string> = { chatgpt: "openai", claude: "anthropic", gemini: "google", kimi: "moonshot", qianwen: "alibaba", deepseek: "deepseek", doubao: "bytedance", yuanbao: "tencent" };
/** 地址里写产品的名字；工具库里没有的，写公司的。 */
export const keyOf = (org: string) => Object.keys(ORG_OF).find(product => ORG_OF[product] === org) ?? org;
/** 服务器和浏览器算对数，末位会差一点。坐标取两位小数，两边才对得上。 */
export const round2 = (value: number) => Math.round(value * 100) / 100;
/** 场景里的工具名，对应榜上的哪家公司。办公套壳产品（如豆包工作）用的型号没公开，不硬对。 */
export const ORG_BY_NAME: Record<string, string> = { ChatGPT: "openai", Claude: "anthropic", Gemini: "google", Kimi: "moonshot", 千问: "alibaba", DeepSeek: "deepseek", 豆包: "bytedance", 元宝: "tencent", 文心一言: "baidu", Perplexity: "perplexity", Grok: "xai", 即梦: "bytedance" };
export const dateText = (date: string) => `${Number(date.slice(5, 7))} 月 ${Number(date.slice(8, 10))} 日`;
/** 横轴刻度：取整，两头留一点空。分数没有零点，所以不从零开始画。 */
export function scale(entries: Entry[]): { min: number; max: number; ticks: number[] } {
  const low = Math.min(...entries.map(item => item.low)), high = Math.max(...entries.map(item => item.high)), step = [20, 50, 100, 200, 500].find(size => (Math.ceil(high / size) - Math.floor(low / size)) <= 4) ?? 500;
  const min = Math.floor(low / step) * step, max = Math.ceil(high / step) * step;
  return { min, max, ticks: Array.from({ length: Math.round((max - min) / step) + 1 }, (_, index) => min + index * step) };
}
