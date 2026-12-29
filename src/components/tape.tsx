"use client";

import { LazyMotion, useSpring, useTransform, useVelocity, type MotionStyle } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, type CSSProperties } from "react";
import { scale, type Placed, type Sheet } from "@/lib/arena";
import { fromOrg } from "@/lib/makers";
import { emWidth } from "@/lib/shapes";

const features = () => import("motion/react").then(part => part.domAnimation);
const FULL = 1180, HIGH = 520, ROOM = 39, SECOND = 144;
type Hung = { row: Placed; at: number; /** 挂在第几层。 */ lane: number; };
/** 名牌挨得近就错开挂：先放分高的，放不下就换下一层。 */
function hang(rows: Placed[], at: (score: number) => number): Hung[] {
  const lanes: { from: number; to: number }[][] = [];
  return rows.map(row => {
    const spot = at(row.score), half = emWidth(row.product, .03) * 11 + 15, middle = spot / 100 * FULL;
    let lane = lanes.findIndex(taken => taken.every(item => middle + half + 5 < item.from || middle - half - 5 > item.to));
    if (lane < 0) lane = lanes.push([]) - 1;
    lanes[lane].push({ from: middle - half, to: middle + half }); return { row, at: spot, lane };
  });
}
/** 手机上只放得下两列。挤在一起的往下让，再拿一根斜线牵回自己的分数。 */
function settle(rows: Placed[], at: (score: number) => number) {
  const last = [-ROOM, -ROOM], placed = rows.map(row => { const real = (100 - at(row.score)) / 100 * HIGH, lane = Math.max(real, last[0] + ROOM) <= Math.max(real, last[1] + ROOM) ? 0 : 1, y = Math.max(real, last[lane] + ROOM); last[lane] = y; return { row, real, lane, y }; });
  for (const lane of [0, 1]) { let floor = HIGH; for (const item of placed.filter(one => one.lane === lane).reverse()) { item.y = Math.min(item.y, floor); floor = item.y - ROOM; } }
  return placed;
}
/** 一块名牌：换一项就滑到新的分数上，滑得越快甩得越高，到了还要晃两下。 */
function Tag({ hung: { row, at, lane }, over, onOver }: { hung: Hung; over: boolean; onOver: (model: string | null) => void }) {
  const spring = useSpring(at, { stiffness: 90, damping: 17 }), speed = useVelocity(spring), sway = useSpring(useTransform(speed, value => Math.max(-38, Math.min(38, value * .32))), { stiffness: 130, damping: 5.5 }), left = useTransform(spring, value => `${value}%`);
  useEffect(() => { spring.set(at); }, [spring, at]);
  return <m.li className="tag" data-from={fromOrg(row)} data-over={over || undefined} style={{ left, rotate: sway, "--lane": lane } as MotionStyle} onPointerEnter={() => onOver(row.model)} onPointerLeave={() => onOver(null)}><b>{row.product}</b><span>{Math.round(row.score)}</span></m.li>;
}
/** 黄尺子。横轴是分数，名牌挂在自己的分数上；黑的那一段，落进去就和第一名分不出高下。手机上尺子竖过来。 */
export function Tape({ rows: every, sheet, over, onOver }: { rows: Placed[]; sheet: Sheet; over: string | null; onOver: (model: string | null) => void }) {
  const rows = every.slice(0, 12), { min, max, ticks } = scale(rows), at = (value: number) => Math.round((value - min) / (max - min) * 10000) / 100, lead = rows[0], small = (ticks[1] - ticks[0]) / 10;
  const marks = Array.from({ length: Math.round((max - min) / small) + 1 }, (_, index) => index), wide = hang(rows, at), high = settle(rows, at), deep = Math.max(...wide.map(item => item.lane)) + 1, shown = rows.find(row => row.model === over);
  const label = `${sheet.test.label}的分数，从高到低：${rows.map(row => `${row.product} ${Math.round(row.score)}`).join("，")}`;
  return <LazyMotion features={features} strict><div className="tape" role="img" aria-label={label} style={{ "--deep": deep } as CSSProperties}>
    <div className="tape-band" aria-hidden="true">
      <i className="tape-lead" style={{ "--a": `${at(lead.low)}%`, "--b": `${at(lead.high)}%` } as CSSProperties} />
      {shown && <i className="tape-range" style={{ "--a": `${at(shown.low)}%`, "--b": `${at(shown.high)}%` } as CSSProperties} />}
      <div className="tape-ticks" key={`${min}-${max}`}>{marks.map(index => <i key={index} data-size={index % 10 === 0 ? 3 : index % 5 === 0 ? 2 : undefined} style={{ "--x": `${Math.round(index / (marks.length - 1) * 10000) / 100}%` } as CSSProperties}>{index % 10 === 0 && index < marks.length - 1 && <span>{min + index * small}</span>}</i>)}</div>
    </div>
    <ul className="tape-tags is-wide" aria-hidden="true">{wide.map(item => <Tag key={item.row.org} hung={item} over={item.row.model === over} onOver={onOver} />)}</ul>
    <div className="tape-tall" aria-hidden="true"><svg width="100%" height={HIGH}>{high.map(({ row, real, lane, y }) => <path key={row.org} d={`M0 ${real.toFixed(1)}L${lane ? SECOND : 18} ${y.toFixed(1)}`} />)}</svg><ul>{high.map(({ row, lane, y }) => <li key={row.org} data-from={fromOrg(row)} style={{ top: Math.round(y), left: lane ? SECOND : 18 }}>{row.product}</li>)}</ul></div>
  </div></LazyMotion>;
}
