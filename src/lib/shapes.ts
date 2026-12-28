/** 十三件事，十三块积木。宽、高和四个角的圆弧用同一个单位，画多大都是这个形。全是凸的，物理引擎能直接用。 */
export interface Shape { w: number; h: number; /** 左上、右上、右下、左下。 */ r: [number, number, number, number]; }
export const SHAPES: Record<string, Shape> = {
  deck: { w: 1.5, h: .96, r: [0, 0, 0, 0] }, copy: { w: 1.32, h: 1, r: [.5, 0, .5, 0] }, resume: { w: 1.02, h: 1.1, r: [.51, .51, 0, 0] }, translate: { w: 1.42, h: .76, r: [.38, .38, .38, .38] },
  research: { w: 1.2, h: 1.2, r: [.6, .6, .6, .6] }, table: { w: 1.1, h: 1.1, r: [0, 0, 0, 0] }, contract: { w: 1.02, h: 1.18, r: [0, .4, 0, 0] }, meeting: { w: 1.12, h: 1.08, r: [.54, .54, 0, .54] },
  poster: { w: .98, h: 1.26, r: [.49, .49, .49, .49] }, video: { w: 1.24, h: 1.1, r: [0, .55, .55, 0] }, feeling: { w: 1.12, h: 1.12, r: [0, .56, .56, .56] },
  code: { w: 1.36, h: .92, r: [0, 0, .46, .46] }, homework: { w: 1.16, h: 1.12, r: [0, 1.12, 0, 0] },
};
const part = (value: number, whole: number) => `${Math.round(value / whole * 10000) / 100}%`;
/** 写成百分比的圆角，跟着块子一起放大缩小。 */
export const radiusOf = ({ w, h, r }: Shape) => `${r.map(value => part(value, w)).join(" ")} / ${r.map(value => part(value, h)).join(" ")}`;
/** 沿着边走一圈的点，圆弧每个角取几个。 */
export function outline({ w, h, r }: Shape, wide: number, steps = 7): { x: number; y: number }[] {
  const size = wide / w, corners: [x: number, y: number, radius: number, from: number][] = [[r[0], r[0], r[0], Math.PI], [w - r[1], r[1], r[1], Math.PI * 1.5], [w - r[2], h - r[2], r[2], 0], [r[3], h - r[3], r[3], Math.PI / 2]];
  const points = corners.flatMap(([x, y, radius, from]) => radius === 0 ? [{ x: x * size, y: y * size }] : Array.from({ length: steps + 1 }, (_, index) => { const angle = from + index / steps * Math.PI / 2; return { x: (x + Math.cos(angle) * radius) * size, y: (y + Math.sin(angle) * radius) * size }; }));
  // 半圆的两段弧会在同一点接上。重合的点让物理引擎算不出这条边朝哪，块子会直接漏到地板下面。
  return points.filter((point, index) => { const next = points[(index + 1) % points.length]; return Math.hypot(point.x - next.x, point.y - next.y) > wide / 1000; });
}

/** 大字要刚好撑满一格，得先知道它有多宽。思源黑体最粗那一档的英文字宽，单位是百分之一个字。 */
const WIDE = " 23!40\"63#61$61%99&77'35(40)40*53+61,35-38.35/38061161261361461561661761861961:35;35<61=61>61?54@104A66B70C67D73E63F60G73H77I35J59K71L60M88N76O79P69Q79R71S64T64U76V64W94X66Y61Z62_57a61b66c54d66e60f40g62h66i32j32k63l33m98n66o64p66q66r46s51t44u65v61w90x60y60z53";
const widths = new Map([...WIDE.matchAll(/([^\d]|\d(?=61))(\d{2,3})/g)].map(found => [found[1], Number(found[2]) / 100]));
/** 几个字宽，已经减掉字距。 */
export const emWidth = (text: string, tight = .055) => Math.round([...text].reduce((sum, char) => sum + (char.charCodeAt(0) > 255 ? 1 : widths.get(char) ?? .62) - tight, 0) * 100) / 100;
