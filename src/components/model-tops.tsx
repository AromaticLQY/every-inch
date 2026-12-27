"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { ToolMark } from "@/components/tool-mark";
import { round2 } from "@/lib/metrics";
import { money } from "@/lib/price";

export interface TopRow { slug: string; name: string; product: string; home: boolean; value: number; low?: number; high?: number; }
export interface TopList { id: string; title: string; note: string; more: string; kind: "dot" | "bar"; unit: "" | "%" | "$"; rows: { all: TopRow[]; home: TopRow[] }; }
const show = (list: TopList, value: number) => list.unit === "$" ? money(value) : `${value}${list.unit}`;
/** 换三把尺子看型号。只放前八，想看全的去型号库。 */
export function ModelTops({ lists }: { lists: TopList[] }) {
  const [home, setHome] = useState(false);
  return <>
    <div className="switch" role="group" aria-label="看哪些">{[false, true].map(value => <button key={String(value)} type="button" aria-pressed={home === value} onClick={() => setHome(value)}>{value ? "国内直接能用" : "全部"}</button>)}</div>
    <div className="tops">{lists.map(list => {
      const rows = home ? list.rows.home : list.rows.all, low = list.kind === "dot" ? Math.floor((Math.min(...rows.map(row => row.low ?? row.value)) - 1) / 5) * 5 : 0, high = list.kind === "dot" ? Math.ceil(Math.max(...rows.map(row => row.high ?? row.value)) / 5) * 5 : Math.max(...rows.map(row => row.value)), x = (value: number) => `${round2((value - low) / (high - low) * 100)}%`;
      return <section key={list.id} aria-labelledby={`top-${list.id}`}><h3 id={`top-${list.id}`}><Link href={`/models?${list.more}${home ? "&home=1" : ""}`}>{list.title}</Link></h3><p>{list.note}</p>
        <ol>{rows.map(row => <li key={row.slug} data-from={row.home ? "home" : "away"}><Link href={`/models/${row.slug}`}><ToolMark name={row.product} size={22} /><span>{row.name}</span><b>{show(list, row.value)}</b>
          {list.kind === "dot" ? <i className="top-dot" aria-hidden="true" style={{ "--a": x(row.low ?? row.value), "--b": x(row.high ?? row.value), "--x": x(row.value) } as CSSProperties} /> : <i className="top-bar" aria-hidden="true" style={{ "--w": `${Math.max(1.5, round2(row.value / high * 100))}%` } as CSSProperties} />}</Link></li>)}</ol>
        {list.kind === "dot" && <p className="top-ends" aria-hidden="true"><span>{low}</span><span>{high}</span></p>}</section>;
    })}</div>
  </>;
}
