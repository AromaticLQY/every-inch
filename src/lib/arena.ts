import { ARENA, type ArenaPart } from "../../content/arena.data.ts";
import { TESTS, type ArenaTest } from "./arena-tests.ts";
import { dateText } from "./dates.ts";
import { fromOrg, MAKERS, productName } from "./makers.ts";
import { glue, joinNames } from "./words.ts";
export { jobCost, money } from "./price.ts";

/** 榜上的一款模型，换成普通人认识的产品名。 */
export interface Entry { model: string; org: string; product: string; company: string; home: boolean; /** 国内公司，能不能直接用没核到。 */ unsure?: true; score: number; low: number; high: number; votes: number; /** 没查到官方报价就是 undefined。 */ price?: { input: number; output: number; context: number }; }
export interface Placed extends Entry { /** 误差算进去以后，最好能排第几、最差第几。 */ from: number; to: number; /** 和第一名分不出高下。 */ top: boolean; }
export interface Sheet { test: ArenaTest; date: string; total: number; entries: Entry[]; }

export const FETCHED = ARENA.fetchedAt;
export { dateText };
/** 把取回来的一个榜，换成页面用的样子。 */
export const toSheet = (test: ArenaTest, part: ArenaPart): Sheet => ({ test, date: part.date, total: part.total, entries: part.rows.map(([model, org, score, low, high, votes]) => ({ model, org, product: productName(org, test.medium), company: MAKERS[org].company, home: MAKERS[org].home, ...(MAKERS[org].unsure && { unsure: true as const }), score, low, high, votes, price: ARENA.prices[model] })) });
export const SHEETS: Sheet[] = TESTS.flatMap(test => { const part = ARENA.tests.find(item => item.id === test.id); return part ? [toSheet(test, part)] : []; });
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
/** 同样的钱里没有更好的，同样的分里没有更便宜的。把这些点连起来就是划算线。 */
export function bargains<T extends { score: number; cost: number }>(points: T[]): T[] {
  const beaten = (point: T) => points.some(other => other !== point && other.cost <= point.cost && other.score >= point.score && (other.cost < point.cost || other.score > point.score));
  return points.filter(point => !beaten(point)).sort((a, b) => a.cost - b.cost);
}
/** 比第一名低得不多、又便宜得多的那款：低 60 分以内（十个人里还有四个会挑它），价钱不超过第一名的三分之一。没有这样的就不说。 */
export function steal<T extends { score: number; cost: number }>(points: T[], lead: { score: number; cost: number | null }): (T & { less: number; times: number }) | null {
  const { cost } = lead; if (cost === null) return null;
  const best = bargains(points).filter(item => lead.score - item.score <= 60 && item.cost * 3 <= cost).sort((a, b) => b.score - a.score)[0];
  return best ? { ...best, less: Math.round(lead.score - best.score), times: Math.round(cost / best.cost) } : null;
}

/** 一项盲测里，和第一名分不出高下的。国内的单独比；国外的只列国外的。 */
export function front(id: string, home: boolean): Placed[] {
  const sheet = sheetOf(id);
  return sheet ? place(bestOfEach(home ? sheet.entries.filter(item => item.home) : sheet.entries)).filter(row => row.top && (home || fromOrg(row) === "away")) : [];
}

export { glue, joinNames };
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
export const ORG_OF: Record<string, string> = { chatgpt: "openai", claude: "anthropic", gemini: "google", kimi: "moonshot", qianwen: "alibaba", deepseek: "deepseek", doubao: "bytedance", yuanbao: "tencent", baidu: "baidu", zai: "zai", minimax: "minimax", stepfun: "stepfun", kling: "kling" };
/** 画图、做视频单独出了产品的。榜上记在母公司名下，成绩只取用这个名字上榜的那几项。 */
export const PART_OF: Record<string, { org: string; name: string }> = { jimeng: { org: "bytedance", name: "即梦" }, hailuo: { org: "minimax", name: "海螺" } };
/** 这条成绩算不算它的。单独出了产品的归那个产品，豆包和即梦摆一起时，才不会是自己跟自己比。 */
export const owns = (row: Entry, org: string, only?: string) => row.org === org && (only ? row.product === only : !Object.values(PART_OF).some(part => part.org === org && part.name === row.product));
/** 一个工具在榜上的身份：哪家公司，是不是只算其中一部分。 */
export const standing = (product: string): { org: string; only?: string } | null => ORG_OF[product] ? { org: ORG_OF[product] } : PART_OF[product] ? { org: PART_OF[product].org, only: PART_OF[product].name } : null;
/** 地址里写产品的名字；工具库里没有的，写公司的。知道榜上写的是哪个名字就带上，即梦不会跳到豆包去。 */
/** 勾过的公司换了榜叫什么：这个榜上有就用榜上的，没有就用常用十一项里的，再没有用公司登记的名字。有的公司只上过一个不常用的榜。 */
export const nameIn = (sheet: Sheet, org: string): string => [sheet, ...SHEETS].flatMap(item => item.entries).find(item => item.org === org)?.product ?? MAKERS[org].name;
export const keyOf = (org: string, shown?: string) => Object.keys(PART_OF).find(product => PART_OF[product].org === org && PART_OF[product].name === shown) ?? Object.keys(ORG_OF).find(product => ORG_OF[product] === org) ?? org;
/** 服务器和浏览器算对数，末位会差一点。坐标取两位小数，两边才对得上。 */
export const round2 = (value: number) => Math.round(value * 100) / 100;
/** 场景里的工具名，对应榜上的哪家公司。办公套壳产品（如豆包工作）用的型号没公开，不硬对。 */
export const ORG_BY_NAME: Record<string, string> = { ChatGPT: "openai", Claude: "anthropic", Gemini: "google", Kimi: "moonshot", 千问: "alibaba", DeepSeek: "deepseek", 豆包: "bytedance", 元宝: "tencent", 文心一言: "baidu", 智谱清言: "zai", MiniMax: "minimax", 可灵: "kling", Perplexity: "perplexity", Grok: "xai", 即梦: "bytedance" };
/** 超过这么多天没重新取，就当它旧了。榜单大约每周都在变。 */
export const STALE_DAYS = 30;
export const ageInDays = (date: string, now: Date) => Math.floor((now.getTime() - Date.parse(`${date}T00:00:00+08:00`)) / 86400000);
export function ageNote(date: string, now: Date): string | null {
  const age = ageInDays(date, now);
  return age > STALE_DAYS ? `这份榜单是 ${dateText(date)}取的，过去 ${age} 天了，名次可能已经变了。` : null;
}
/** 横轴刻度：取整，两头留一点空。分数没有零点，所以不从零开始画。 */
export function scale(entries: Entry[]): { min: number; max: number; ticks: number[] } {
  const low = Math.min(...entries.map(item => item.low)), high = Math.max(...entries.map(item => item.high)), step = [20, 50, 100, 200, 500].find(size => (Math.ceil(high / size) - Math.floor(low / size)) <= 4) ?? 500;
  const min = Math.floor(low / step) * step, max = Math.ceil(high / step) * step;
  return { min, max, ticks: Array.from({ length: Math.round((max - min) / step) + 1 }, (_, index) => min + index * step) };
}
