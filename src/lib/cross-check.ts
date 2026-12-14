import { bestOfEach, joinNames, ORG_BY_NAME, place, placeText, SHEETS } from "./arena.ts";

/** 场景里选出来的工具，放到大样本盲测里站不站得住。对不上就说对不上。 */
export interface Check { /** 每一项盲测里排第几。 */ lines: { id: string; label: string; text: string; top: boolean }[]; /** 一句提醒；站得住就不写。 */ say: string | null; }

export function crossCheck(slug: string, name: string | null): Check | null {
  if (!name || name === "手上的聊天 AI") return null;
  const org = ORG_BY_NAME[name], sheets = SHEETS.filter(sheet => sheet.test.scenes.includes(slug));
  if (!org) return { lines: [], say: name === "Midjourney" ? "Midjourney 不在榜上，没法对照。" : "盲测比的是大模型的底子，这种成品工具没上榜，没法对照。" };
  const home = sheets.some(sheet => sheet.entries.some(item => item.org === org && item.home));
  const found = sheets.flatMap(sheet => { const rows = place(bestOfEach(home ? sheet.entries.filter(item => item.home) : sheet.entries)), row = rows.find(item => item.org === org); return row ? [{ sheet, rows, row }] : []; });
  if (!found.length) return { lines: [], say: "这几项盲测里没有它，没法对照。" };
  const lines = found.map(({ sheet, row }) => ({ id: sheet.test.id, label: sheet.test.label, text: `${home ? "国内" : ""}第 ${placeText(row)}`, top: row.top }));
  if (found.some(item => item.row.top)) return { lines, say: null };
  const ahead = found[0].rows.filter(item => item.top).slice(0, 3).map(item => item.product);
  return { lines, say: `底子更好的是${joinNames(ahead).replace(/^(?=[A-Za-z])/, " ")}。材料要紧的话，两边各跑一遍再定。` };
}
