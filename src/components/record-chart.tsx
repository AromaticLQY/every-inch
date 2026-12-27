"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { round2 } from "@/lib/metrics";
import { glue } from "@/lib/words";

interface Point { name: string; date: string; score: number; }
export interface Side { label: string; steps: Point[]; }
const day = (date: string) => Date.parse(`${date}T00:00:00Z`) / 86400000;
const text = (value: number) => { const date = new Date(value * 86400000); return `${date.getUTCFullYear()} 年 ${date.getUTCMonth() + 1} 月`; };
const at = (side: Side, value: number) => side.steps.findLast(item => day(item.date) <= value);

/** 纪录线：谁刷新了最好成绩，线就往上跳一格。横着的空当就是慢了多久。 */
export function RecordChart({ slow, fast, today, tone = "place" }: { slow: Side; fast: Side; today: string; /** place 按国内国外上色；plain 只用深浅。 */ tone?: "place" | "plain" }) {
  const [spot, setSpot] = useState<number | null>(null);
  const start = Math.max(day(slow.steps[0].date), day(fast.steps[0].date)) - 20, end = day(today), scores = [...slow.steps, ...fast.steps].map(item => item.score), low = Math.floor(Math.min(...scores) / 10) * 10, high = Math.ceil((Math.max(...scores) + 3) / 10) * 10;
  const x = (value: number) => round2((value - start) / (end - start) * 100), y = (value: number) => round2((1 - (value - low) / (high - low)) * 100);
  // 起点以前的纪录只留最后一条，从左边线上画起。
  const path = (side: Side) => side.steps.filter((_, index) => !side.steps[index + 1] || day(side.steps[index + 1].date) > start).map((item, index) => `${index ? `H${x(day(item.date))}V` : `M${Math.max(0, x(day(item.date)))} `}${y(item.score)}`).join("") + "H100";
  const years = [2024, 2025, 2026, 2027].flatMap(year => [1, 7].map(month => Date.UTC(year, month - 1, 1) / 86400000)).filter(value => value > start && value < end);
  const step = slow.steps.at(-1)!, first = fast.steps.find(item => item.score >= step.score);
  const here = spot === null ? null : { slow: at(slow, spot), fast: at(fast, spot) }, past = here?.slow && fast.steps.find(item => item.score >= here.slow!.score && day(item.date) <= spot!);
  const move = (event: PointerEvent<HTMLDivElement>) => { const area = event.currentTarget.getBoundingClientRect(); setSpot(Math.max(start, Math.min(end, start + (event.clientX - area.left) / area.width * (end - start)))); };
  const events = [...new Set([...slow.steps, ...fast.steps].map(item => day(item.date)))].filter(value => value >= start).sort((a, b) => a - b);
  const keys = (event: KeyboardEvent) => {
    if (event.key === "Escape") return setSpot(null);
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault(); const now = spot ?? end;
    setSpot(event.key === "ArrowRight" ? events.find(value => value > now) ?? now : events.findLast(value => value < now) ?? now);
  };
  return <figure className="record" data-tone={tone}>
    <p className="plot-y">综合考试的最好成绩</p>
    <div className="record-area" tabIndex={0} role="group" aria-label={`${slow.label}和${fast.label}的纪录走势，左右方向键一步步看`} onKeyDown={keys} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setSpot(null)} onBlur={() => setSpot(null)}>
      {Array.from({ length: (high - low) / 20 + 1 }, (_, index) => low + index * 20).filter(value => value <= high).map(value => <i key={value} className="plot-row" style={{ bottom: `${100 - y(value)}%` }}><span>{value}</span></i>)}
      {years.map(value => <i key={value} className="plot-col" data-half={new Date(value * 86400000).getUTCMonth() ? "" : undefined} style={{ left: `${x(value)}%` }}><span>{new Date(value * 86400000).getUTCMonth() ? "7 月" : `${new Date(value * 86400000).getUTCFullYear()} 年`}</span></i>)}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {first && spot === null && <path className="record-lag" vectorEffect="non-scaling-stroke" d={`M${x(day(first.date))} ${y(step.score)}H${x(day(step.date))}`} />}
        <path className="record-fast" vectorEffect="non-scaling-stroke" d={path(fast)} /><path className="record-slow" vectorEffect="non-scaling-stroke" d={path(slow)} />
        {spot !== null && <path className="record-now" vectorEffect="non-scaling-stroke" d={`M${x(spot)} 0V100`} />}
      </svg>
      <b className="record-name" data-side="fast" style={{ bottom: `${100 - y(fast.steps.at(-1)!.score)}%` }}>{fast.label}</b>
      <b className="record-name" data-side="slow" style={{ top: `${y(step.score)}%` }}>{slow.label}</b>
      {here && [["fast", here.fast], ["slow", here.slow]].map(([side, item]) => item && typeof item === "object" && <em key={String(side)} className="record-dot" data-side={String(side)} style={{ left: `${x(spot!)}%`, top: `${y(item.score)}%` }} />)}
      {here && <div className="plot-tip record-tip" data-flip={x(spot!) > 55 || undefined} style={{ left: `${x(spot!)}%` }} role="status"><b>{text(spot!)}</b><dl>{([[fast, here.fast], [slow, here.slow]] as const).map(([side, item]) => <div key={side.label}><dt>{side.label}</dt><dd>{item ? `${item.name}，${item.score}` : "还没有"}</dd></div>)}</dl>{past && here.slow && <small>{glue(slow.label, `的这个分，${fast.label}在`, text(day(past.date)), "就到过")}</small>}</div>}
    </div>
    <figcaption>线往上跳一格，就是有新型号刷新了纪录。{first && glue("虚线那一段，是", step.name, "考到的分，", first.name, "更早就考到了。")}</figcaption>
  </figure>;
}
