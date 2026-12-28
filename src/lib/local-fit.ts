/** 自己电脑装得下哪款：只有算法，不带数据，浏览器里也能用。 */
export type Pc = "mac" | "card" | "plain";
export interface LocalRow {
  id: string; name: string; org: string; mark: string; home: boolean;
  /** 文件有多大、跑起来要占多少，GB。 */ size: number; need: number; parts: number;
  /** 综合考试：[分数, 误差下限, 误差上限]。没人公开考过是 null。 */ score: [number, number, number] | null;
  /** 网上最强的什么时候考到这个分。 */ peer: { name: string; date: string } | null;
  /** 每次只动用多少亿参数。 */ active: number | null; licence: string; slug: string | null;
  /** 粘进终端就能装。国内那条走魔搭。 */ run: { home: string | null; away: string }; /** 文件页。 */ page: string;
}
/** 尺子上能停的几档，GB。 */
export const STOPS = [6, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192, 256, 512] as const;
export const COMMON: Record<Pc, number[]> = { mac: [8, 16, 24, 32, 64, 128], card: [6, 8, 12, 16, 24, 32], plain: [8, 16, 32, 64] };
/** 跑起来比文件大两成，这是 Hugging Face 给的估法。 */
export const EXTRA = 1.2;
/** 显存整块都能用。内存还要留给系统和别的软件，这个数是我们估的。 */
export const SYSTEM = 4;
export const roomOf = (pc: Pc, gb: number): number => pc === "card" ? gb : Math.max(0, gb - SYSTEM);
export type Fit = "yes" | "tight" | "no";
/** 装得下；关掉别的软件能塞下；塞不下。 */
export const fitOf = (row: LocalRow, pc: Pc, gb: number): Fit => row.need <= roomOf(pc, gb) ? "yes" : row.need <= gb ? "tight" : "no";
export interface LocalAnswer {
  /** 先装这个。没有一款考过时，是装得下里面个头最大的。 */ pick: LocalRow | null; tested: boolean;
  /** 误差碰到一起、分不出高下的。 */ tied: LocalRow[]; /** 首选每次都要动用全部参数时，换一款快得多的。 */ quick: LocalRow | null;
  /** 装得下、但没人公开考过的。 */ untested: LocalRow[];
  /** 再多一点内存就能装、而且更强的那一款。 */ next: { row: LocalRow; gb: number } | null;
}
export function answerFor(rows: LocalRow[], pc: Pc, gb: number): LocalAnswer {
  const fits = rows.filter(row => fitOf(row, pc, gb) === "yes"), ranked = fits.filter(row => row.score).sort((a, b) => b.score![0] - a.score![0]), untested = fits.filter(row => !row.score).sort((a, b) => b.need - a.need), pick = ranked[0] ?? untested[0] ?? null;
  const tied = pick?.score ? ranked.slice(1).filter(row => row.score![2] >= pick.score![1]) : [], quick = pc !== "card" && pick?.score && pick.active === null ? ranked.find(row => row.active !== null) ?? null : null;
  let next: LocalAnswer["next"] = null;
  for (const stop of STOPS) { if (stop <= gb) continue; const better = rows.filter(row => row.score && fitOf(row, pc, stop) === "yes" && (!pick?.score || row.score[1] > pick.score[0])).sort((a, b) => b.score![0] - a.score![0])[0]; if (better) { next = { row: better, gb: stop }; break; } }
  return { pick, tested: Boolean(pick?.score), tied, quick, untested: untested.filter(row => row !== pick), next };
}
/** 尺子从 1 GB 到 700 GB，每大一倍走同样长。返回百分比。 */
const LONG = Math.log2(700);
export const alongTape = (gb: number): number => Math.round(Math.min(1, Math.max(0, Math.log2(gb) / LONG)) * 10000) / 100;
export const stopNear = (percent: number): number => STOPS.reduce((best, stop) => Math.abs(alongTape(stop) - percent) < Math.abs(alongTape(best) - percent) ? stop : best);
const one = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;
export function readPc(raw: Record<string, string | string[] | undefined>): { pc: Pc | null; gb: number } {
  const pc = one(raw.pc), gb = Number(one(raw.gb)); return { pc: pc === "mac" || pc === "card" || pc === "plain" ? pc : null, gb: (STOPS as readonly number[]).includes(gb) ? gb : 16 };
}
export const pcHref = (pc: Pc, gb: number): string => `/local?pc=${pc}&gb=${gb}`;
/** 3.3、13.9、240。 */
export const gbText = (value: number): string => value >= 100 ? String(Math.round(value)) : String(Math.round(value * 10) / 10);
