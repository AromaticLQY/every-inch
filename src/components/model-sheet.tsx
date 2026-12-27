"use client";

import { X } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ToolMark } from "@/components/tool-mark";
import { METRICS, show, spanOf, valueOf, type Model } from "@/lib/metrics";

const READS: Record<string, string> = { image: "图片", pdf: "PDF", audio: "声音", video: "视频" };
/** 选中的几款，一项一项对着看。误差碰得到一起的，不说谁赢。 */
export function ModelSheet({ models, test, onDrop }: { models: Model[]; test: string; onDrop?: (slug: string) => void }) {
  const wins = models.map(() => 0), lines = METRICS.map(metric => {
    const values = models.map(item => valueOf(item, metric.id)), known = values.flatMap(value => value ?? []), top = known.length > 1 ? (metric.better === "high" ? Math.max(...known) : Math.min(...known)) : null, lead = models[values.findIndex(value => value === top)], span = lead && spanOf(lead, metric.id);
    const best = values.map((value, index) => { if (top === null || value === null || metric.id === "released") return false; const mine = spanOf(models[index], metric.id); return show(metric.id, value) === show(metric.id, top) || Boolean(span && mine && mine[1] >= span[0]); }), clear = best.filter(Boolean).length < known.length;
    if (clear && metric.id !== "released") best.forEach((won, index) => { if (won) wins[index]++; });
    return { metric, values, best: clear ? best : best.map(() => false), tied: !clear && known.length > 1 && metric.id !== "released" };
  });
  const most = Math.max(...wins), lead = models.filter((_, index) => wins[index] === most);
  return <section className="part" id="side-by-side" aria-labelledby="side-title"><header><h2 id="side-title">{models.length} 款对着看</h2><p aria-live="polite">{lead.length === 1 ? `${lead[0].name} 占先的项目最多，一共 ${most} 项。` : `${lead.map(item => item.name).join("、")} 各占先 ${most} 项。`}项目多少不等于更适合你，先看你在乎的那一行。</p></header>
    <div className="sheet-scroll" tabIndex={0} role="group" aria-label="对比表，可以左右滑"><table className="sheet model-sheet" role="table" style={{ "--n": models.length } as CSSProperties}>
      <thead role="rowgroup"><tr role="row"><td />{models.map(item => <th key={item.slug} role="columnheader" scope="col"><ToolMark name={item.product} size={30} /><span><Link href={`/models/${item.slug}`}>{item.name}</Link><small>{item.product}</small></span>{onDrop && <button type="button" className="icon-button" aria-label={`把 ${item.name} 拿掉`} onClick={() => onDrop(item.slug)}><X size={16} /></button>}</th>)}</tr></thead>
      <tbody role="rowgroup">{lines.map(({ metric, values, best, tied }) => <tr key={metric.id} role="row"><th role="rowheader" scope="row">{metric.label}{metric.id === "vote" && `（${test}）`}<small>{metric.better === "low" ? "越低越好" : metric.id === "eci" || metric.id === "vote" ? tied ? "算上误差，分不出高下" : "带误差" : ""}</small></th>{values.map((value, index) => { const span = spanOf(models[index], metric.id); return <td key={models[index].slug} role="cell" data-name={models[index].name} data-best={best[index] || undefined}><b>{show(metric.id, value)}</b>{span && <small>{span.map(edge => show(metric.id, edge)).join("–")}</small>}</td>; })}</tr>)}
        <tr role="row"><th role="rowheader" scope="row">除了文字还能读</th>{models.map(item => <td key={item.slug} role="cell" data-name={item.name}>{item.reads.length ? item.reads.map(kind => READS[kind]).join("、") : "没查到"}</td>)}</tr>
        <tr role="row"><th role="rowheader" scope="row">能不能自己装</th>{models.map(item => <td key={item.slug} role="cell" data-name={item.name}>{item.open ? "能，权重公开" : "不能"}</td>)}</tr>
        <tr role="row"><th role="rowheader" scope="row">在国内</th>{models.map(item => <td key={item.slug} role="cell" data-name={item.name}>{item.home ? "直接能用" : "要额外条件"}</td>)}</tr></tbody></table></div>
  </section>;
}
