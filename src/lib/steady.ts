import { better, joinNames, place, type Placed, type Sheet } from "./arena.ts";
import { sheetsFor } from "./cross-check.ts";
import { issuesOf } from "./history.ts";
import { glue, hanzi } from "./words.ts";

/** 一年里谁最稳。每月取一期，只在国内或国外自己这一边里比。 */
export type Cell = "first" | "tied" | "behind" | "none";
export interface Stand { org: string; product: string; cells: Cell[]; /** 有几期在第一梯队，算上分最高的那几期。 */ held: number; /** 有几期分最高。 */ firsts: number; }
export interface Camp { rows: Stand[]; /** 这一边有成绩的有几期。 */ issues: number; /** 分最高的换过几次人。 */ turns: number; /** 换人的那几次里，有几次新旧两家其实分不出高下。 */ close: number; leaders: number; steadiest: Stand[]; }
export interface Steady { sheet: Sheet; dates: string[]; home: Camp; away: Camp; }
/** 期数太少，看不出稳不稳。 */
export const ENOUGH = 6;

export function campOf(issues: Placed[][]): Camp {
  const stands = new Map<string, Stand>();
  let last: Placed | null = null, turns = 0, close = 0;
  issues.forEach((rows, at) => rows.forEach(row => {
    const known = stands.get(row.org) ?? { org: row.org, product: row.product, cells: issues.map((): Cell => "none"), held: 0, firsts: 0 };
    known.cells[at] = row === rows[0] ? "first" : row.top ? "tied" : "behind";
    known.held += Number(row.top); known.firsts += Number(row === rows[0]); known.product = row.product;
    stands.set(row.org, known);
  }));
  for (const rows of issues) {
    const lead = rows[0]; if (!lead) continue;
    if (last && lead.org !== last.org) { turns += 1; const old = rows.find(row => row.org === last!.org); if (old && better(lead, old) !== "a") close += 1; }
    last = lead;
  }
  const rows = [...stands.values()].filter(item => item.held).sort((a, b) => b.held - a.held || b.firsts - a.firsts);
  return { rows, issues: issues.filter(item => item.length).length, turns, close, leaders: rows.filter(item => item.firsts).length, steadiest: rows.filter(item => item.held === rows[0].held) };
}
const cache = new Map<string, Steady | null>();
export function steadyOf(sheet: Sheet): Steady | null {
  const known = cache.get(sheet.test.id); if (known !== undefined) return known;
  const list = sheet.test.how === "vote" ? issuesOf(sheet) : [], side = (home: boolean) => campOf(list.map(issue => place(issue.rows.filter(row => row.home === home && !row.unsure))));
  const made = list.length >= ENOUGH ? { sheet, dates: list.map(item => item.date), home: side(true), away: side(false) } : null;
  cache.set(sheet.test.id, made);
  return made;
}
/** 一件事对得上的几项里，往期够多的。首页拿来下结论的那项打头。 */
export const steadyFor = (slug: string, lead: string): Steady[] => sheetsFor(slug).flatMap(sheet => steadyOf(sheet) ?? []).sort((a, b) => Number(b.sheet.test.id === lead) - Number(a.sheet.test.id === lead));

/** “一年里”或“七个月里”。 */
export const spanOf = (item: Steady): string => { const days = (Date.parse(item.dates.at(-1)!) - Date.parse(item.dates[0])) / 86_400_000; return days >= 300 ? "一年里" : `${hanzi(Math.round(days / 30.4))}个月里`; };
/** 真的换：新上来的那家，和下去的那家拉得开差距。 */
export const real = (side: Camp): number => side.turns - side.close;
/** 榜首的事，一句话。 */
export function turnLine(item: Steady, home: boolean): string {
  const side = home ? item.home : item.away, who = home ? "国内榜首" : "国外榜首", span = side.issues < item.dates.length ? "上榜以来" : spanOf(item);
  if (!side.turns) return `${who}${span}没换过`;
  return `${who}${span}换了 ${side.turns} 次，${!real(side) ? side.turns > 1 ? "都没拉开差距" : "没拉开差距" : real(side) === side.turns ? side.turns > 1 ? "次次都拉开了差距" : "拉开了差距" : `${real(side)} 次拉开了差距`}`;
}
/** 现在还在第一梯队的几家，分最高的在前。 */
export const nowOf = (side: Camp): Stand[] => side.rows.filter(item => ["first", "tied"].includes(item.cells.at(-1)!)).sort((a, b) => Number(b.cells.at(-1) === "first") - Number(a.cells.at(-1) === "first"));
/** 守得最久的那家，最近掉下来了没有。 */
export const slipped = (side: Camp): boolean => side.steadiest.length > 0 && !side.steadiest.some(item => nowOf(side).includes(item));
/** 谁最稳。没有谁一直在前面，或者最稳的刚掉下来，就照实说。 */
export function holdLine(side: Camp): string {
  const [best] = side.steadiest; if (!best) return "";
  const names = joinNames(side.steadiest.slice(0, 3).map(item => item.product));
  if (slipped(side)) return glue(names, `守了 ${best.held} 期，最近落到后面了，现在靠前的是`, joinNames(nowOf(side).slice(0, 3).map(item => item.product)));
  return best.held === side.issues ? glue(names, `每一期都在第一梯队，一共 ${side.issues} 期`) : glue("最稳的是", names, `，${side.issues} 期里 ${best.held} 期在第一梯队`);
}
/** 所以怎么办。换得勤又拉得开差距的，才值得隔一阵回来看。 */
export function adviceOf(side: Camp): string {
  const [best] = side.steadiest; if (!best) return "";
  if (slipped(side)) return "正在换人的时候，先按月用着，别急着认准一家。";
  if (real(side) >= 3) return "这一项变得快。要付钱就按月付，隔一两个月回来看一眼。";
  if (best.held >= side.issues * .9) return "用着顺手就不用换。冒出新的第一，多半只差在误差里。";
  return "没有谁能一直在前面。提示词和大纲存在自己手里，换谁都接得上。";
}
