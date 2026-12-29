import { EVERY } from "./all-boards.ts";
import { bestOfEach, better, chance, glue, jobCost, money, ORG_OF, owns, place, placeText, round2, scale, SHEETS, standing, type Placed, type Sheet } from "./arena.ts";
import { MAKERS } from "./makers.ts";
import { axisOf, metricOf, placeOf, rank, show, spanOf, valueOf, type MetricId, type Model } from "./metrics.ts";
import { ALL, rowOf } from "./models.ts";
import { sayOf, type Strip, type StripMark } from "./strip.ts";
import { isAway } from "./tools.ts";

/** 摆在一起比的一方：可能工具库里有，可能只在榜上有，也可能两边都有。 */
export interface Side { /** 地址里用的名字。 */ key: string; name: string; org?: string; /** 只算用这个名字上榜的那几项。 */ only?: string; product?: string; home: boolean; unsure?: true; /** 在几项盲测里有分。 */ tests: number; }
export const MOST = 4;
const productByOrg = Object.fromEntries(Object.entries(ORG_OF).map(([product, org]) => [org, product]));
const on = (sheets: Sheet[], org: string, only?: string) => sheets.filter(sheet => sheet.entries.some(item => owns(item, org, only))).length;
const countTests = (org: string, only?: string) => on(SHEETS, org, only) || on(EVERY, org, only);

/** 能选的都有谁：榜上的公司，加上工具库里没上榜的产品。 */
export function sidesFrom(products: { id: string; name: string }[]): Side[] {
  const made = Object.entries(MAKERS).filter(([org]) => countTests(org) > 0).map(([org, maker]) => { const product = productByOrg[org], known = products.find(item => item.id === product); return { key: known ? known.id : org, name: known?.name ?? maker.name, org, product: known?.id, home: maker.home, ...(maker.unsure && { unsure: true as const }), tests: countTests(org) }; });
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

const clip = (value: number) => round2(Math.min(100, Math.max(0, value)));
const named = (rows: { mark: StripMark; score: number }[]) => [...rows].sort((a, b) => b.score - a.score);
/** 盲测画成尺子：分数、误差、别家都在哪，再说一句谁领先、领先多少。 */
export function voteStrips(sides: Side[], sheets: Sheet[] = SHEETS): Strip[] {
  return rounds(sides, sheets).map(({ sheet, cells }) => {
    const all = bestOfEach(sheet.entries), { min, max } = scale(all), at = (value: number) => clip((value - min) / (max - min) * 100), { test } = sheet, kind = test.medium === "text" ? "text" as const : "media" as const;
    const rows = cells.flatMap(({ row, best }, index) => row ? [{ row, score: row.score, mark: { side: sides[index].key, name: sides[index].name, home: row.home, ...(row.unsure && { unsure: true as const }), at: at(row.score), from: at(row.low), to: at(row.high), value: String(Math.round(row.score)), error: `±${Math.round((row.high - row.low) / 2)}`, place: `${all.length} 家里第 ${placeText(row)}`, model: row.product === sides[index].name ? row.model : `${row.product}：${row.model}`, best } }] : []);
    const marks = rows.map(item => item.mark), sorted = named(rows), top = rows.find(item => item.mark === sorted[0].mark)!, next = sorted.find(item => !item.mark.best), rest = next && rows.find(item => item.mark === next.mark)!;
    const more = marks.length < 2 || !rest ? "" : test.how === "vote" ? glue("和", rest.mark.name, "放在一起盲选，一百次里大约选", `${marks.filter(mark => mark.best).length > 1 ? top.mark.name : "它"} ${chance(top.score, rest.score)} 次`) : glue("比", rest.mark.name, `高 ${Math.round(top.score - rest.score)} 分`);
    return { id: test.id, label: test.label, asks: test.asks, kind, href: `/evaluations?test=${test.id}`, others: all.filter(item => !rows.some(({ row }) => row === item || row.model === item.model)).map(item => at(item.score)), zone: marks.length > 1 ? [top.mark.from, top.mark.to] : null, marks, missing: cells.flatMap((cell, index) => cell.row ? [] : [sides[index].name]), say: sayOf(marks, kind, false), more };
  });
}
const EXAMS: MetricId[] = ["eci", "facts", "maths", "code", "madeUp"];
/** 考试画成尺子：每家派自己考得最好的那款去。误差碰得到一起的算并列；没给误差的，只说谁的数字好看。 */
export function examStrips(sides: Side[]): Strip[] {
  const teams = sides.map(side => side.org && !side.only ? ALL.filter(item => item.org === side.org) : []);
  return EXAMS.flatMap((id): Strip[] => {
    const metric = metricOf(id)!, low = metric.better === "low", axis = axisOf(ALL, id), at = (value: number) => clip((low ? 1 - axis.at(value) : axis.at(value)) * 100);
    const span = (model: Model): [number, number] => { const value = valueOf(model, id)!, error = id === "facts" || id === "maths" || id === "code" ? rowOf(model.slug)?.exams?.[id]?.[1] ?? 0 : 0; return spanOf(model, id) ?? [value - error, value + error]; };
    const rows = teams.flatMap((team, index) => { const [model] = rank(team.filter(item => valueOf(item, id) !== null), id); return model ? [{ model, index, value: valueOf(model, id)!, span: span(model) }] : []; });
    if (rows.length < 2) return [];
    const lead = rows.reduce((top, row) => (low ? row.value < top.value : row.value > top.value) ? row : top), tied = (row: typeof lead) => row === lead || (low ? row.span[0] <= lead.span[1] : row.span[1] >= lead.span[0]);
    const marks = rows.map((row): StripMark => { const ends = row.span.map(at).sort((a, b) => a - b), half = (row.span[1] - row.span[0]) / 2; return { side: sides[row.index].key, name: sides[row.index].name, home: sides[row.index].home, at: at(row.value), from: ends[0], to: ends[1], value: show(id, row.value), error: half ? `±${Math.round(half * 10) / 10}` : "", place: `${placeOf(row.model, id, ALL)!.of} 款里第 ${placeOf(row.model, id, ALL)!.place}`, model: row.model.name, best: tied(row) }; });
    const mine = marks[rows.indexOf(lead)];
    return [{ id, label: metric.label, asks: metric.asks, kind: "exam", href: `/models?y=${id}`, others: ALL.filter(item => !rows.some(row => row.model === item)).flatMap(item => { const value = valueOf(item, id); return value === null ? [] : [at(value)]; }), zone: mine.from < mine.to ? [mine.from, mine.to] : null, marks, missing: sides.filter((_, index) => !rows.some(row => row.index === index)).map(side => side.name), say: sayOf(marks, "exam", low), more: "" }];
  });
}
/** 哪家便宜。拿中文问答里最好、又查得到官方报价的那款来比。 */
export function priceStrip(sides: Side[]): Strip | null {
  const rows = sides.flatMap((side, index) => { const row = pricedRow(side); return row ? [{ index, row, cost: jobCost(row.price!) }] : []; });
  if (rows.length < 2) return null;
  const axis = axisOf(ALL, "cost"), at = (value: number) => clip((1 - axis.at(value)) * 100), order = [...rows].sort((a, b) => a.cost - b.cost), [first, second] = order;
  const marks = rows.map(({ index, row, cost }): StripMark => ({ side: sides[index].key, name: sides[index].name, home: sides[index].home, at: at(cost), from: at(cost), to: at(cost), value: money(cost), error: "", place: `读 100 万 token ${money(row.price!.input)}，写 ${money(row.price!.output)}`, model: row.model, best: cost === first.cost })), times = second.cost / first.cost;
  return { id: "cost", label: "一份活的价钱", asks: "读 100 万 token、写 10 万 token，按官网接口价算", kind: "price", href: "/models?x=cost", others: ALL.flatMap(item => item.cost === null ? [] : [at(item.cost)]), zone: null, marks, missing: sides.filter((_, index) => !rows.some(row => row.index === index)).map(side => side.name), say: sayOf(marks, "price", true), more: times >= 1.5 ? glue(sides[second.index].name, `是它的 ${times >= 10 ? Math.round(times) : Math.round(times * 10) / 10} 倍`) : "" };
}
/** 这一家在文字盲测里最好、又查得到官方报价的那款。 */
export function pricedRow(side: Side): Placed | null {
  if (!side.org) return null;
  for (const sheet of SHEETS) if (sheet.test.medium === "text") { const row = place(bestOfEach(sheet.entries)).find(item => owns(item, side.org!, side.only)); if (row?.price) return row; }
  return null;
}
