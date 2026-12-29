"use client";

import { useState, useSyncExternalStore, type PointerEvent } from "react";
import { axisOf, edge, metricOf, round2, show, valueOf, type MetricId, type Model } from "@/lib/metrics";

/** 图越窄，同样几个字占的比例越大。排名字时按这三档估：每个字母占百分之几、离点多远、行有多高。 */
const ROOM = { phone: { letter: 2.7, gap: 3.6, tall: 3.4 }, tablet: { letter: 1.2, gap: 2, tall: 2.8 }, desk: { letter: .74, gap: 1.2, tall: 2.8 } }, EDGES = ["(max-width:700px)", "(max-width:1000px)"];
const useRoom = () => ROOM[useSyncExternalStore<keyof typeof ROOM>(update => { const media = EDGES.map(query => matchMedia(query)); media.forEach(item => item.addEventListener("change", update)); return () => media.forEach(item => item.removeEventListener("change", update)); }, () => matchMedia(EDGES[0]).matches ? "phone" : matchMedia(EDGES[1]).matches ? "tablet" : "desk", () => "desk")];
type Side = "right" | "left" | "top" | "bottom";
export function Plot({ models, x, y, pins, onPin, hint = "点一下，选进对比" }: { models: Model[]; x: MetricId; y: MetricId; pins: string[]; onPin: (slug: string) => void; /** 提示框最后一行：点了会怎样。 */ hint?: string }) {
  const [over, setOver] = useState<string | null>(null), { letter, gap, tall } = useRoom(), list = models.filter(item => valueOf(item, x) !== null && valueOf(item, y) !== null);
  if (list.length < 2) return <p className="lab-none">这样筛下来，两项都有成绩的不到两款，画不成图。放宽一个条件试试。</p>;
  const ax = axisOf(list, x), ay = axisOf(list, y), line = edge(list, x, y), best = new Set(line.map(item => item.slug)), dots = list.map(item => ({ item, left: round2(ax.at(valueOf(item, x)!) * 100), up: round2(ay.at(valueOf(item, y)!) * 100) }));
  // 名字只给划算线上的和选中的写。右边、左边、上面、下面挨个试，挑压住的点最少的；实在没地方就不写，鼠标移上去都看得到。
  // 压住别的划算点最糟，压住那条线次之，压住普通的点还好。
  const path = line.map(item => dots.find(dot => dot.item === item)!);
  const crosses = (left: number, wide: number, up: number, own: (typeof dots)[number]) => path.slice(1).some((end, index) => { const from = path[index]; return [0, .25, .5, .75, 1].some(part => { const at = left + wide * part, span = end.left - from.left; if (own.left === at || at < Math.min(from.left, end.left) || at > Math.max(from.left, end.left)) return false; return Math.abs(from.up + (span ? (at - from.left) / span : 0) * (end.up - from.up) - up) < tall; }); });
  const taken: { left: number; up: number; wide: number }[] = [], named = new Map<string, Side>();
  for (const dot of [...dots].filter(entry => best.has(entry.item.slug) || pins.includes(entry.item.slug)).sort((a, b) => Number(pins.includes(b.item.slug)) - Number(pins.includes(a.item.slug)) || b.up - a.up)) {
    const wide = dot.item.name.length * letter + .6;
    const spots = ([["right", dot.left + gap, dot.up], ["top", dot.left - wide / 2, dot.up + 4.6], ["left", dot.left - wide - gap, dot.up], ["bottom", dot.left - wide / 2, dot.up - 4.6]] as [Side, number, number][]).filter(([, left, up]) => left > 0 && left + wide < 101 && up > 2 && !taken.some(other => Math.abs(other.up - up) < 4.4 && left < other.left + other.wide && left + wide > other.left))
      .map(([side, left, up], order) => ({ side, left, up, hits: dots.reduce((sum, other) => other !== dot && Math.abs(other.up - up) < (best.has(other.item.slug) ? tall + 1.4 : tall) && other.left > left - .6 && other.left < left + wide + .6 ? sum + (best.has(other.item.slug) ? 4 : 1) : sum, 0) + (crosses(left, wide, up, dot) ? 1.5 : 0) + order * .1 })).sort((a, b) => a.hits - b.hits);
    if (!spots.length) continue;
    taken.push({ left: spots[0].left, up: spots[0].up, wide }); named.set(dot.item.slug, spots[0].side);
  }
  const near = (event: PointerEvent<HTMLDivElement>) => {
    const area = event.currentTarget.getBoundingClientRect(), px = event.clientX - area.left, py = event.clientY - area.top;
    const [first] = dots.map(dot => ({ slug: dot.item.slug, far: Math.hypot(dot.left / 100 * area.width - px, (1 - dot.up / 100) * area.height - py) })).sort((a, b) => a.far - b.far);
    return first.far < 44 ? first.slug : null;
  };
  const shown = dots.find(dot => dot.item.slug === over), mx = metricOf(x)!, my = metricOf(y)!, corner = `${my.better === "high" ? "top" : "bottom"}-${mx.better === "high" ? "right" : "left"}`;
  return <figure className="plot" role="group" aria-label={`${my.label}对${mx.label}的散点图`}>
    <p className="plot-y">{my.label}{my.better === "low" ? "，越低越好" : ""}</p>
    <div className="plot-area" role="img" aria-label={`两项都占便宜的有${line.map(item => `${item.name}，${my.label} ${show(y, valueOf(item, y))}，${mx.label} ${show(x, valueOf(item, x))}`).join("；")}。`} onPointerMove={event => setOver(near(event))} onPointerDown={event => setOver(near(event))} onPointerLeave={() => setOver(null)} onClick={() => over && onPin(over)} data-hot={over ? "" : undefined}>
      {ay.ticks.map(tick => <i key={`y${tick.value}`} className="plot-row" style={{ bottom: `${round2(tick.at * 100)}%` }}><span>{tick.label}</span></i>)}
      {ax.ticks.map(tick => <i key={`x${tick.value}`} className="plot-col" style={{ left: `${round2(tick.at * 100)}%` }}><span>{tick.label}</span></i>)}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points={line.map(item => `${round2(ax.at(valueOf(item, x)!) * 100)},${round2(100 - ay.at(valueOf(item, y)!) * 100)}`).join(" ")} vectorEffect="non-scaling-stroke" /></svg>
      {x !== "released" && y !== "released" && <span className="plot-corner" data-at={corner}>{corner.startsWith("top") ? "↑" : "↓"} 越靠这个角越好</span>}
      {dots.map(({ item, left, up }) => <i key={item.slug} className="plot-dot" data-home={item.home || undefined} data-best={best.has(item.slug) || undefined} data-pin={pins.includes(item.slug) || undefined} data-over={over === item.slug || undefined} style={{ left: `${left}%`, bottom: `${up}%` }}>{named.has(item.slug) && <span data-side={named.get(item.slug)}>{item.name}</span>}</i>)}
      {shown && <div className="plot-tip" data-flip={shown.left > 60 || undefined} data-low={shown.up > 70 || undefined} style={{ left: `${shown.left}%`, bottom: `${shown.up}%` }}><b>{shown.item.name}</b><span>{shown.item.product}，{show("released", valueOf(shown.item, "released"))} 发布</span><dl>{[my, mx].map(metric => <div key={metric.id}><dt>{metric.label}</dt><dd>{show(metric.id, valueOf(shown.item, metric.id))}</dd></div>)}</dl><small>{hint}</small></div>}
    </div>
    <p className="plot-x">{mx.label}{mx.log ? "，往右翻着倍涨" : ""}{mx.better === "low" && !mx.log ? "，越低越好" : ""}</p>
    <figcaption><span data-home="">国内直接能用</span><span>国外的</span><span data-line="">{x === "cost" ? `黄线连着最划算的 ${line.length} 款，想更好就得多花钱` : x === "released" ? `黄线连着一次次刷新纪录的 ${line.length} 款` : `黄线上的 ${line.length} 款，没有被谁两项都比下去`}</span></figcaption>
  </figure>;
}
