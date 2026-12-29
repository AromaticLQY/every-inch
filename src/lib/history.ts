import { HISTORY } from "../../content/arena.history.ts";
import { EVERY } from "./all-boards.ts";
import { bestOfEach, better, chance, glue, jobCost, joinNames, keyOf, owns, place, placeText, SHEETS, type Entry, type Placed, type Sheet } from "./arena.ts";
import { MAKERS, productName } from "./makers.ts";

/** 一期榜单，每家只留分最高的一款。分数的零点每期会挪，所以只在同一期里比，不拿两期的分数直接相减。 */
export interface Issue { date: string; rows: Placed[]; }
const cache = new Map<string, Issue[]>();
export function issuesOf(sheet: Sheet): Issue[] {
  const known = cache.get(sheet.test.id);
  if (known) return known;
  const past = (HISTORY[sheet.test.id] ?? []).filter(item => item.date < sheet.date).map(item => ({ date: item.date, rows: place(item.rows.map(([model, org, score, low, high]): Entry => ({ model, org, product: productName(org, sheet.test.medium), company: MAKERS[org].company, home: MAKERS[org].home, ...(MAKERS[org].unsure && { unsure: true as const }), score, low, high, votes: 0 }))) }));
  const list = [...past, { date: sheet.date, rows: place(bestOfEach(sheet.entries)) }];
  cache.set(sheet.test.id, list);
  return list;
}
const days = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000;
/** 存没存往期。没存的，不能说人家“刚上榜”。 */
export const hasPast = (sheet: Sheet): boolean => issuesOf(sheet).length > 1;
/** 大约一个月前的那一期。隔得太近看不出变化。 */
export const monthAgo = (sheet: Sheet): Issue | null => issuesOf(sheet).filter(item => days(item.date, sheet.date) >= 20).at(-1) ?? null;
/** 和除它以外最强的那家放在一起盲选，一百次里被选中几次。50 以上就是它领先。 */
export function share(org: string, rows: Placed[]): number | null {
  const mine = rows.find(row => row.org === org), other = rows.find(row => row.org !== org);
  return mine && other ? chance(mine.score, other.score) : null;
}

/** 一条走势：每期一个数，那期没上榜就是 null。 */
export interface Point { date: string; value: number | null; }
export const trail = (org: string, sheet: Sheet): Point[] => sheet.test.how === "vote" ? issuesOf(sheet).map(issue => ({ date: issue.date, value: share(org, issue.rows) })) : [];

/** 国内最好的那款，对国外最好的那款。 */
export interface Gap { sheet: Sheet; points: (Point & { home: string; away: string })[]; /** 有没有满一年。有的项目开得晚。 */ year: boolean; first: number; last: number; home: string; away: string; }
export function gaps(sheets = SHEETS): Gap[] {
  return sheets.filter(sheet => sheet.test.how === "vote").flatMap(sheet => {
    const points = issuesOf(sheet).flatMap(issue => { const home = issue.rows.find(row => row.home), away = issue.rows.find(row => !row.home && !row.unsure); return home && away ? [{ date: issue.date, value: chance(home.score, away.score), home: home.product, away: away.product }] : []; });
    const last = points.at(-1);
    return last && points.length > 1 ? [{ sheet, points, year: days(points[0].date, last.date) >= 300, first: points[0].value, last: last.value, home: last.home, away: last.away }] : [];
  });
}
/** 差两三次多半是误差，当成没变。 */
const REAL = 4;
export function gapLine(list: Gap[]): string {
  const near = list.filter(item => item.year && item.last - item.first >= REAL).length, far = list.filter(item => item.year && item.first - item.last >= REAL).length, ahead = list.filter(item => item.last > 50).length;
  return [near ? `${list.length} 项里，有 ${near} 项比一年前追近了` : `${list.length} 项里，没有哪项明显追近`, far ? `${far} 项拉远了` : "", ahead ? `${ahead} 项已经反超` : ""].filter(Boolean).join("，");
}

/** 一条看得懂的变化。误差碰在一起的起落不算。 */
export interface Move { kind: "first" | "home" | "up" | "new" | "down"; org: string; product: string; model: string; text: string; }
const ORDER: Move["kind"][] = ["first", "home", "up", "new", "down"];
const topOf = (rows: Placed[]) => rows.filter(row => row.top);
export function compareIssues(before: Placed[], after: Placed[]): Move[] {
  const moves: Move[] = [], told = new Set<string>();
  const add = (kind: Move["kind"], row: Placed, text: string) => { if (told.has(row.org)) return; told.add(row.org); moves.push({ kind, org: row.org, product: row.product, model: row.model, text }); };
  const lead = (kind: "first" | "home", was: Placed[], is: Placed[], alone: string, tied: string) => {
    const old = topOf(was), now = topOf(is), joined = now.filter(row => !old.some(item => item.org === row.org)), left = old.filter(row => !now.some(item => item.org === row.org));
    for (const row of joined) add(kind, row, now.length === 1 ? `${alone}${left.length ? glue("，原来是", joinNames(left.map(item => item.product))) : ""}` : `${tied}${glue("，和", now.filter(item => item.org !== row.org).slice(0, 3).map(item => item.product).join("、"), "分不出高下")}`);
    if (!joined.length && left.length && now.length === 1) add(kind, now[0], glue("甩开了", joinNames(left.slice(0, 3).map(item => item.product)), kind === "first" ? "，单独第一" : "，国内单独第一"));
  };
  if (!before.length || !after.length) return [];
  lead("first", before, after, "成了第一", "追进第一梯队");
  const home = (rows: Placed[]) => place(rows.filter(row => row.home));
  if (home(before).length && home(after).length) lead("home", home(before), home(after), "成了国内第一", "追进国内第一梯队");
  // 升降只在两期都在榜的公司之间算，不然新来一家，后面的全都“落了一名”。
  const both = (rows: Placed[], other: Placed[]) => new Map(place(rows.filter(row => other.some(item => item.org === row.org))).map(row => [row.org, row]));
  const then = both(before, after), now = both(after, before);
  for (const row of after) {
    const was = then.get(row.org), is = now.get(row.org), shown = before.find(item => item.org === row.org);
    if (!was || !is || !shown) add("new", row, `第一次上榜，排第 ${placeText(row)}`);
    else if (is.to < was.from && row.to < shown.from) add("up", row, `从第 ${placeText(shown)} 升到第 ${placeText(row)}`);
    else if (is.from > was.to) add("down", row, `从第 ${placeText(shown)} 落到第 ${placeText(row)}`);
  }
  return moves.sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind));
}
export interface Change { sheet: Sheet; since: string; moves: Move[]; }
export const changes = (sheets = SHEETS): Change[] => sheets.flatMap(sheet => { const before = monthAgo(sheet); return before ? [{ sheet, since: before.date, moves: compareIssues(before.rows, issuesOf(sheet).at(-1)!.rows) }] : []; });

/** 一家公司在每一项里的成绩，按强到弱排。十一项常用的一项都没上，就去全部三十五项里找，不能人在榜上、点进去却说没有。 */
export interface Result { sheet: Sheet; row: Placed; rows: Placed[]; /** 只和国内的比排第几，国外的没有。 */ home: string | null; trail: Point[]; share: number | null; }
export function profile(org: string, only?: string, sheets?: Sheet[]): Result[] {
  const list = resultsIn(sheets ?? SHEETS, org, only); return list.length || sheets ? list : resultsIn(EVERY, org, only);
}
function resultsIn(sheets: Sheet[], org: string, only?: string): Result[] {
  return sheets.flatMap(sheet => {
    const rows = place(bestOfEach(sheet.entries)), row = rows.find(item => owns(item, org, only));
    if (!row) return [];
    const mates = place(rows.filter(item => item.home));
    return [{ sheet, row, rows, home: row.home ? placeText(mates.find(item => item.org === org)!) : null, trail: trail(org, sheet), share: sheet.test.how === "vote" ? share(org, rows) : null }];
  }).sort((a, b) => Number(b.row.top) - Number(a.row.top) || (a.row.from + a.row.to) / a.rows.length - (b.row.from + b.row.to) / b.rows.length);
}
/** 一句话说清它行在哪。只说相对名次，不说“好”“不好”。 */
export function profileLine(results: Result[], tests = results.every(item => SHEETS.includes(item.sheet)) ? SHEETS.length : EVERY.length): string {
  const name = (list: Result[]) => joinNames(list.slice(0, 3).map(item => item.sheet.test.label)), top = results.filter(item => item.row.top), late = results.filter(item => !item.row.top && item.row.from > item.rows.length / 2);
  if (results.length && late.length === results.length) return `${tests} 项盲测里上了 ${results.length} 项：${joinNames(results.map(item => item.sheet.test.label))}，${results.length > 1 ? "都" : ""}排在后半截。`;
  const homeTop = results.filter(item => item.home && !item.row.top && !late.includes(item) && /^1(–|$)/.test(item.home));
  const strong = top.length ? `${name(top)}${top.length > 3 ? `等 ${top.length} 项` : ""}在第一梯队` : homeTop.length ? `${name(homeTop)}${homeTop.length > 3 ? `等 ${homeTop.length} 项` : ""}在国内第一梯队` : `最靠前的是${name([results.find(item => !late.includes(item)) ?? results[0]])}`;
  return `${tests} 项盲测里上了 ${results.length} 项。${strong}${late.length ? `，${name([...late].reverse())}排在后半截` : ""}。`;
}

/** 价钱划不划算：同一项盲测里，分不比它低、又便宜得多的有谁。 */
export interface Worth { sheet: Sheet; row: Placed; cost: number; /** 有报价的里面，从便宜往贵排第几。 */ rank: number; of: number; cheaper: { row: Placed; cost: number }[]; }
export function worth(results: Result[]): Worth | null {
  const found = results.filter(item => item.sheet.test.medium === "text" && item.sheet.test.how === "vote" && item.row.price).sort((a, b) => SHEETS.indexOf(a.sheet) - SHEETS.indexOf(b.sheet))[0];
  if (!found) return null;
  const cost = jobCost(found.row.price!), priced = found.rows.filter(row => row.price).map(row => ({ row, cost: jobCost(row.price!) }));
  return { sheet: found.sheet, row: found.row, cost, rank: 1 + priced.filter(item => item.cost < cost).length, of: priced.length, cheaper: priced.filter(item => item.row.org !== found.row.org && item.cost <= cost * .8 && better(found.row, item.row) !== "a").sort((a, b) => a.cost - b.cost).slice(0, 3) };
}
/** 和它水平挨着的两家，最值得放一起比。挨着的不够两家，就补分数离它最近的。对上的是即梦的成绩，就说即梦，不说豆包。 */
export function rivalsOf(org: string, only?: string): { org: string; name: string }[] {
  const near = new Map<string, { org: string; name: string; times: number; gap: number }>();
  for (const result of profile(org, only)) for (const row of result.rows) {
    if (row.org === org || row.home !== result.row.home) continue;
    const gap = Math.max(0, row.low - result.row.high, result.row.low - row.high);
    const name = only || !owns(row, row.org) ? row.product : MAKERS[row.org].name, key = keyOf(row.org, row.product);
    near.set(key, { org: row.org, name: near.get(key)?.name ?? name, times: (near.get(key)?.times ?? 0) + (gap ? 0 : 1), gap: Math.min(near.get(key)?.gap ?? Infinity, gap) });
  }
  return [...near.values()].sort((a, b) => b.times - a.times || a.gap - b.gap).slice(0, 2).map(({ org: company, name }) => ({ org: company, name }));
}
