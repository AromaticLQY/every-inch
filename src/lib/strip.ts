import { glue, hanzi, joinNames } from "./words.ts";

/** 摆一起比用的一把尺子：几家挂在同一条线上，越靠右越好。只有算法，不带数据，浏览器也能用。 */
export interface StripMark { side: string; name: string; home: boolean; /** 在尺子上的位置和误差，0 到 100。 */ at: number; from: number; to: number; /** 名牌上的数。 */ value: string; error: string; place: string; model: string; /** 这几家里最好的，或者和最好的分不出高下。 */ best: boolean; }
export type StripKind = "text" | "media" | "exam" | "price";
export interface Strip { id: string; label: string; asks: string; kind: StripKind; href: string; /** 没被选中的别家，画成细线。 */ others: number[]; /** 落进这一段，就和最好的分不出高下。 */ zone: [number, number] | null; marks: StripMark[]; missing: string[]; say: string; more: string; }

/** 几项里谁单独最好、谁并列最好。只数两家以上都有成绩的盲测。 */
export function tally(keys: string[], strips: Strip[]): { shared: number; sides: { key: string; alone: number; tied: number }[] } {
  const shared = strips.filter(item => (item.kind === "text" || item.kind === "media") && item.marks.length > 1), winners = (item: Strip) => item.marks.filter(mark => mark.best);
  const won = (key: string, alone: boolean) => shared.filter(item => { const top = winners(item); return top.length > 0 && (top.length === 1) === alone && top.some(mark => mark.side === key); }).length;
  return { shared: shared.length, sides: keys.map(key => ({ key, alone: won(key, true), tied: won(key, false) })) };
}
const COUNT = (count: number) => count === 2 ? "两" : hanzi(count);
/** 最上面那句大字。挑了几件事，就只按那几件说。 */
/** 有一家明显比别家好，不是并列，也不是只有一家有成绩。 */
export const apart = (strip: Strip) => strip.marks.length > 1 && strip.marks.filter(mark => mark.best).length === 1;
export function headline(keys: string[], names: Record<string, string>, strips: Strip[], chosen: boolean): string {
  const { shared, sides } = tally(keys, strips), order = [...sides].sort((a, b) => b.alone - a.alone || b.tied - a.tied), [first, second] = order, name = names[first.key];
  if (!shared) return chosen ? "这几件事，没有同时测过它们" : "没有哪项盲测同时测过它们";
  if (chosen && strips.length === 1) return strips.find(item => item.marks.length > 1)!.say;
  if (sides.every(item => item.alone === 0 && item.tied === first.tied)) return chosen ? `这${COUNT(shared)}件事，分不出高下` : "分不出高下";
  if (first.alone === second.alone && first.tied === second.tied) return chosen ? "各有所长，看哪件更要紧" : "各有所长，看你做哪件事";
  if (chosen) return first.alone === shared ? glue(`这${COUNT(shared)}件事，都是`, name, "领先") : glue(`这${COUNT(shared)}件事，`, name, "更靠前");
  return shared < 3 ? `能比的只有${COUNT(shared)}项，先别下结论` : glue(name, "赢得最多");
}
/** 谁最好，一句话。 */
export function sayOf(marks: StripMark[], kind: StripKind, low: boolean): string {
  const best = marks.filter(mark => mark.best).map(mark => mark.name), most = marks.length > 2 ? "最" : "更";
  if (marks.length < 2) return marks.length ? glue("只有", marks[0].name, kind === "price" ? "查到价钱" : "有成绩") : "都没有成绩";
  if (best.length === marks.length) return `${COUNT(best.length)}家分不出高下`;
  if (best.length > 1) return glue(joinNames(best), "分不出高下");
  return glue(best[0], kind === "price" ? `${most}便宜` : kind === "exam" ? low ? `编得${most}少` : `考得${most}好` : "领先");
}

/** 名牌多宽，按最粗的字估。挨得近的错开挂，好的先占上面那层。 */
const wideOf = (mark: StripMark) => [...mark.name].reduce((sum, char) => sum + (char.charCodeAt(0) > 255 ? 16 : 9.6), 0) + mark.value.length * 8.4 + 28;
export function hang(marks: StripMark[], full: number): { lanes: number[]; halves: number[]; deep: number } {
  const taken: { from: number; to: number }[][] = [], halves = marks.map(mark => Math.round(wideOf(mark) / 2)), lanes = marks.map(() => 0);
  const order = marks.map((_, index) => index).sort((a, b) => marks[b].at - marks[a].at);
  for (const index of order) {
    const half = halves[index], middle = Math.min(full - half, Math.max(half, marks[index].at / 100 * full));
    let lane = taken.findIndex(row => row.every(item => middle + half + 4 < item.from || middle - half - 4 > item.to)); if (lane < 0) lane = taken.push([]) - 1;
    taken[lane].push({ from: middle - half, to: middle + half }); lanes[index] = lane;
  }
  return { lanes, halves, deep: Math.max(1, taken.length) };
}
