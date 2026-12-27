import { anySheet } from "./all-boards.ts";
import { joinNames, ORG_BY_NAME, place, placeText, type Placed, type Sheet } from "./arena.ts";
import { testsFor } from "./arena-tests.ts";
import { issuesOf, monthAgo } from "./history.ts";

/** 场景里选出来的工具，放到大样本盲测里站不站得住。对不上就说对不上。 */
export interface Check { /** 每一项盲测里排第几。 */ lines: { id: string; label: string; text: string; top: boolean }[]; /** 一句提醒；站得住就不写。 */ say: string | null; }

/** 和这件事对得上的几项盲测，常用的排前面。 */
export const sheetsFor = (slug: string): Sheet[] => testsFor(slug).flatMap(test => anySheet(test.id) ?? []);
const current = (sheet: Sheet): Placed[] => issuesOf(sheet).at(-1)!.rows;
export function crossCheck(slug: string, name: string | null, rowsOf: (sheet: Sheet) => Placed[] = current): Check | null {
  if (!name || name === "手上的聊天 AI") return null;
  const org = ORG_BY_NAME[name], sheets = sheetsFor(slug).map(sheet => ({ sheet, rows: rowsOf(sheet) }));
  if (!org) return { lines: [], say: name === "Midjourney" ? "Midjourney 不在榜上，没法对照。" : "盲测比的是大模型的底子，这种成品工具没上榜，没法对照。" };
  const home = sheets.some(item => item.rows.some(row => row.org === org && row.home));
  const found = sheets.flatMap(({ sheet, rows: every }) => { const rows = home ? place(every.filter(item => item.home)) : every, row = rows.find(item => item.org === org); return row ? [{ sheet, rows, row }] : []; });
  if (!found.length) return { lines: [], say: "这几项盲测里没有它，没法对照。" };
  const lines = found.map(({ sheet, row }) => ({ id: sheet.test.id, label: sheet.test.label, text: `${home ? "国内" : ""}第 ${placeText(row)}`, top: row.top }));
  if (found.some(item => item.row.top)) return { lines, say: null };
  const ahead = found[0].rows.filter(item => item.top).slice(0, 3);
  return { lines, say: `底子更好的是${joinNames(ahead.map(item => item.product)).replace(/^(?=[A-Za-z])/, " ")}。材料要紧的话，两边各跑一遍再定。` };
}
/** 站得住、排在后面、没法对照。 */
export type Footing = "holds" | "behind" | "none";
const footing = (check: Check | null): Footing => !check?.lines.length ? "none" : check.say ? "behind" : "holds";
/** 每条推荐现在站不站得住，一个月前又怎样。 */
export interface Verdict { slug: string; scene: string; id: string; label: string; pick: string; now: Footing; then: Footing; check: Check; }
export function verdicts(picks: { slug: string; title: string; conditions: { id: string; label: string; pick: string | null }[] }[]): Verdict[] {
  const before = (sheet: Sheet) => monthAgo(sheet)?.rows ?? [];
  return picks.flatMap(pick => pick.conditions.flatMap(item => { const check = crossCheck(pick.slug, item.pick); return check && item.pick ? [{ slug: pick.slug, scene: pick.title, id: item.id, label: item.label, pick: item.pick, now: footing(check), then: footing(crossCheck(pick.slug, item.pick, before)), check }] : []; }));
}
