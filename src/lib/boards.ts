import type { ScenePick } from "./picks.ts";
import { productOf } from "./tools.ts";

/** 一项测评画成一张图：谁测的、满分多少、每家多少。不同来源的分数从不放进同一张图。 */
export interface BoardRow { name: string; value: number; /** 原文用词而不是数字时，照写。 */ text?: string; sub?: string; }
interface BoardBase { id: string; /** 切换按钮上的字，三个字以内最好。 */ label: string; /** 这张图在说什么，一句话。 */ say: string; evidence: string; /** 选中哪些情况时，自动换到这张。 */ on: string[]; note?: string; }
export interface BarBoard extends BoardBase { kind: "bar"; max: number; unit: string; /** 数字越小越好。 */ lower?: boolean; /** 原文写的误差。差距没超过它，就当打平。 */ margin?: number; /** 比的是几种活，不是几个工具。 */ jobs?: boolean; rows: BoardRow[]; }
/** 没有分数的场景只比“有没有”。空着就是没查到，不等于没有。 */
export interface GridBoard extends BoardBase { kind: "grid"; cols: string[]; rows: { label: string; cells: (string | null)[] }[]; }
export type Board = BarBoard | GridBoard;

export const isBar = (board: Board): board is BarBoard => board.kind === "bar";
/** 名次从好到坏。分数一样的按原来的先后。 */
export const ranked = (board: BarBoard): BoardRow[] => [...board.rows].sort((a, b) => board.lower ? a.value - b.value : b.value - a.value);
const even = (board: BarBoard, a: number, b: number) => Math.abs(a - b) <= (board.margin ?? 0);
export const leaders = (board: BarBoard): string[] => { const best = ranked(board)[0].value; return board.rows.filter(row => even(board, row.value, best)).map(row => row.name); };
export const boardFor = (boards: Board[], condition: string | null): Board | undefined => boards.find(board => condition !== null && board.on.includes(condition));
export const show = (row: BoardRow, board: BarBoard) => row.text ?? `${row.value}${board.unit}`;

export interface Duel { slug: string; scene: string; evidence: string; board: BarBoard; a: BoardRow; b: BoardRow; /** 谁更好；一样就是 null。 */ better: "a" | "b" | null; }
/** 两个工具在哪些测评里碰过面。只算同一张图里都有分的。 */
export function duels(picks: ScenePick[], boards: Record<string, Board[]>, a: string, b: string): Duel[] {
  return picks.flatMap(pick => (boards[pick.slug] ?? []).filter(isBar).filter(board => !board.jobs).flatMap(board => {
    const pairs = (id: string) => board.rows.filter(row => productOf(row.name) === id), left = pairs(a), right = pairs(b);
    // 同一家有两种模式时，只拿叫法最接近的一对，不重复计数。
    const mode = (name: string) => name.split(" ")[1] ?? "", one = left.find(row => right.some(other => mode(other.name) === mode(row.name))) ?? left[0], two = one && (right.find(row => mode(row.name) === mode(one.name)) ?? right[0]);
    if (!one || !two) return [];
    const better = even(board, one.value, two.value) ? null : (one.value > two.value) === !board.lower ? "a" as const : "b" as const;
    return [{ slug: pick.slug, scene: pick.title, evidence: board.evidence, board, a: one, b: two, better }];
  }));
}

/** 硬伤：引用不存在的依据、指向不存在的情况、分数越界、推荐的工具在图里却没有分。 */
export function checkBoards(pick: ScenePick, boards: Board[]): string[] {
  const issues: string[] = [], where = (board: Board) => `${pick.slug}/${board.id}`, seen = new Map<string, string>();
  if (new Set(boards.map(board => board.id)).size !== boards.length) issues.push(`${pick.slug}：图的编号重复`);
  for (const board of boards) {
    if (!pick.evidence.some(item => item.id === board.evidence)) issues.push(`${where(board)}：引用了不存在的依据 ${board.evidence}`);
    for (const id of board.on) {
      const condition = pick.conditions.find(item => item.id === id);
      if (!condition) { issues.push(`${where(board)}：没有“${id}”这种情况`); continue; }
      if (seen.has(id)) issues.push(`${where(board)}：“${condition.label}”已经对到 ${seen.get(id)}`);
      seen.set(id, board.id);
      if (isBar(board) && !condition.evidence.includes(board.evidence)) issues.push(`${where(board)}：“${condition.label}”的依据里没有 ${board.evidence}`);
      const names = isBar(board) ? board.jobs ? null : board.rows.map(row => row.name) : board.cols;
      if (names && condition.pick && !names.includes(condition.pick)) issues.push(`${where(board)}：图里没有推荐的 ${condition.pick}`);
    }
    if (isBar(board)) {
      if (board.rows.length < 2) issues.push(`${where(board)}：至少要有两根柱子才叫比`);
      if (board.rows.some(row => row.value < 0 || row.value > board.max)) issues.push(`${where(board)}：分数越界`);
      if (new Set(board.rows.map(row => row.name)).size !== board.rows.length) issues.push(`${where(board)}：名字重复`);
    } else if (board.rows.some(row => row.cells.length !== board.cols.length)) issues.push(`${where(board)}：格子数对不上`);
  }
  return issues;
}
