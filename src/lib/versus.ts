import { bestOfEach, better, ORG_OF, owns, place, SHEETS, standing, type Placed, type Sheet } from "./arena.ts";
import { MAKERS } from "./makers.ts";
import { isAway } from "./tools.ts";

/** 摆在一起比的一方：可能工具库里有，可能只在榜上有，也可能两边都有。 */
export interface Side { /** 地址里用的名字。 */ key: string; name: string; org?: string; /** 只算用这个名字上榜的那几项。 */ only?: string; product?: string; home: boolean; /** 在几项盲测里有分。 */ tests: number; }
export const MOST = 4;
const productByOrg = Object.fromEntries(Object.entries(ORG_OF).map(([product, org]) => [org, product]));
const countTests = (org: string, only?: string) => SHEETS.filter(sheet => sheet.entries.some(item => owns(item, org, only))).length;

/** 能选的都有谁：榜上的公司，加上工具库里没上榜的产品。 */
export function sidesFrom(products: { id: string; name: string }[]): Side[] {
  const made = Object.entries(MAKERS).filter(([org]) => countTests(org) > 0).map(([org, maker]) => { const product = productByOrg[org], known = products.find(item => item.id === product); return { key: known ? known.id : org, name: known?.name ?? maker.name, org, product: known?.id, home: maker.home, tests: countTests(org) }; });
  const rest = products.filter(item => !made.some(side => side.product === item.id)).map((item): Side => { const board = standing(item.id); return { key: item.id, name: item.name, ...board, product: item.id, home: !isAway(item.name), tests: board ? countTests(board.org, board.only) : 0 }; });
  return [...made.sort((a, b) => Number(b.home) - Number(a.home) || b.tests - a.tests), ...rest];
}
/** 认得公司名、产品名和旧地址里的 a、b。认不出的丢掉，重复的只留一个。 */
export function chosenSides(all: Side[], query: Record<string, string | string[] | undefined>): Side[] {
  const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";
  const keys = [...one(query.t).split(","), one(query.a), one(query.b)].filter(Boolean);
  const found = [...new Set(keys.flatMap(key => all.find(item => item.key === key || item.org === key || item.product === key) ?? []))].slice(0, MOST);
  if (found.length >= 2) return found;
  const fill = ["kimi", "qianwen", "doubao"].flatMap(key => all.find(item => item.key === key) ?? []).filter(item => !found.includes(item));
  return found.length ? [...found, fill[0]] : fill;
}

/** 一项盲测里，选中的几家各是什么成绩。best 是这几家里分不出高下的最好的。 */
export interface Round { sheet: Sheet; cells: { row: Placed | null; best: boolean }[]; /** 几家都最好，就是打平。 */ tie: boolean; }
export function rounds(sides: Side[], sheets: Sheet[] = SHEETS): Round[] {
  return sheets.flatMap(sheet => {
    const rows = place(bestOfEach(sheet.entries)), mine = sides.map(side => rows.find(row => side.org && owns(row, side.org, side.only)) ?? null), here = mine.filter(row => row !== null);
    if (!here.length) return [];
    const lead = here.reduce((top, row) => row.score > top.score ? row : top), best = mine.map(row => row !== null && here.length > 1 && better(lead, row) === null);
    return [{ sheet, cells: mine.map((row, index) => ({ row, best: best[index] })), tie: best.filter(Boolean).length > 1 }];
  });
}
/** 一句话：几项里谁单独最好、谁并列最好。只数两家以上都有分的。 */
export function tally(sides: Side[], list: Round[]): { shared: number; sides: { side: Side; alone: number; tied: number }[] } {
  const shared = list.filter(item => item.cells.filter(cell => cell.row).length > 1);
  return { shared: shared.length, sides: sides.map((side, index) => ({ side, alone: shared.filter(item => item.cells[index].best && !item.tie).length, tied: shared.filter(item => item.cells[index].best && item.tie).length })) };
}
