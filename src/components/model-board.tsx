"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { useAsked } from "@/components/asked";
import { fetchBoard, useBoard } from "@/components/board-file";
import { useEarly } from "@/components/early";
import { ModelSheet } from "@/components/model-sheet";
import { Plot } from "@/components/plot";
import { ToolMark } from "@/components/tool-mark";
import { TEST_GROUPS, testOf } from "@/lib/arena-tests";
import { LOOK_KEYS, MOST_PINS, readLook, type Look } from "@/lib/look";
import { edge, metricOf, rank, show, valueOf, type MetricId, type Model } from "@/lib/metrics";
import type { Vote } from "@/lib/model-types";
import { glue } from "@/lib/words";

const PLAIN = { x: "cost", y: "eci", sort: "eci", down: true, test: "chat", q: "", org: "", home: false, open: false, see: false, long: false } as const;
const AXES: MetricId[] = ["eci", "vote", "facts", "science", "maths", "code", "look", "madeUp", "cost", "released"], COLUMNS: MetricId[] = ["eci", "vote", "facts", "science", "maths", "code", "look", "madeUp", "cost", "context", "released"];
const PRESETS: [string, MetricId, MetricId][] = [["强不强，贵不贵", "cost", "eci"], ["一年涨了多少", "released", "eci"], ["考得好，聊得好吗", "eci", "vote"], ["记得牢，贵不贵", "cost", "facts"], ["编得少，贵不贵", "cost", "madeUp"]];
const FLAGS: ["home" | "open" | "see" | "long", string][] = [["home", "国内直接能用"], ["open", "能自己下载安装"], ["see", "能看图"], ["long", "一次能读 100 万"]];
const MOST = MOST_PINS, FIRST = 40;
/** 看法写进地址，刷新和分享都回得来。和默认一样的就不写。 */
function address(look: Look): string {
  const query = new URLSearchParams();
  for (const key of ["x", "y", "sort", "test", "q", "org"] as const) if (look[key] && look[key] !== PLAIN[key]) query.set(key, look[key]);
  if (!look.down) query.set("up", "1");
  for (const [key] of FLAGS) if (look[key]) query.set(key, "1");
  if (look.pins.length) query.set("pin", look.pins.join(","));
  return query.size ? `?${query}` : "";
}
const votes = TEST_GROUPS.map(group => ({ ...group, ids: group.ids.filter(id => testOf(id)!.medium === "text") })).filter(group => group.ids.length);

/** 一句话说清这张图。只说算得出来的。 */
function saying(models: Model[], x: MetricId, y: MetricId): string {
  const line = edge(models, x, y), my = metricOf(y)!, mx = metricOf(x)!; if (line.length < 2) return "";
  const [top] = rank(line, y);
  if (x === "cost") {
    const good = valueOf(top, y)!, all = models.flatMap(item => valueOf(item, y) ?? []), worst = my.better === "high" ? Math.min(...all) : Math.max(...all), near = line.filter(item => item !== top && Math.abs(valueOf(item, y)! - good) <= Math.abs(worst - good) * .25 && item.cost! <= top.cost! / 3).sort((a, b) => a.cost! - b.cost!)[0];
    return `${my.label}最好的是 ${top.name}，一份活 ${show("cost", top.cost)}。${near ? `${near.name} 离它不远，只要 ${show("cost", near.cost)}。` : ""}`;
  }
  if (x === "released") return `2025 年 11 月以来，${my.label}的最好成绩从 ${show(y, valueOf(line[0], y))}（${line[0].name}）到了 ${show(y, valueOf(top, y))}（${top.name}）。`;
  return `${my.label}最好的是 ${top.name}（${show(y, valueOf(top, y))}），${mx.label} ${show(x, valueOf(top, x))}。`;
}

/** 型号库：图、对比、表，三处看的是同一批、同一种排法。 */
export function ModelBoard({ models, first }: { models: Model[]; /** 地址里点名了哪一项盲测，服务器先把数带过来。 */ first?: { test: string; votes: Record<string, Vote> } }) {
  const [look, setLook] = useAsked(LOOK_KEYS, ask => readLook(ask, models)), [all, setAll] = useState(false), file = useBoard(look.test), sent = first?.test === look.test ? first.votes : null;
  useEffect(() => { if (look.test !== "chat" && !sent) fetchBoard(look.test); }, [look.test, sent]);
  function change(next: Partial<Look>) { const then = { ...look, ...next }; setLook(then, `${window.location.pathname}${address(then)}${window.location.hash}`); if ("sort" in next || "q" in next || "org" in next) setAll(false); }
  const area = useEarly<HTMLDivElement>(box => {
    const field = (name: string) => box.querySelector<HTMLInputElement & HTMLSelectElement>(`[name="${name}"]`), next: Partial<Look> = {};
    for (const key of ["q", "org", "test", "x", "y"] as const) { const value = field(key)?.value; if (value !== undefined && value !== look[key]) Object.assign(next, { [key]: value }); }
    for (const [key] of FLAGS) { const on = field(key)?.checked; if (on !== undefined && on !== look[key]) next[key] = on; }
    const pins = [...box.querySelectorAll<HTMLInputElement>("[name=pin]:checked")].map(item => item.value); if (pins.join() !== look.pins.join() && pins.length) next.pins = pins.slice(0, MOST);
    if (Object.keys(next).length) change(next);
  });
  // 换了盲测项目，“盲测”这一列就换成那一项的分。
  const scores = sent ? sent : look.test === "chat" ? null : typeof file === "object" ? file.models : {}, full = scores ? models.map(item => ({ ...item, vote: scores[item.slug] ?? null })) : models, loading = look.test !== "chat" && !sent && typeof file !== "object";
  const word = look.q.trim().toLowerCase(), list = full.filter(item => (!word || `${item.name} ${item.product}`.toLowerCase().includes(word)) && (!look.org || item.org === look.org) && (!look.home || item.home) && (!look.open || item.open) && (!look.see || item.reads.includes("image")) && (!look.long || (item.context ?? 0) >= 1000000));
  const rows = rank(list, look.sort, look.down), shown = all ? rows : rows.slice(0, FIRST), pinned = look.pins.flatMap(slug => full.find(item => item.slug === slug) ?? []), test = testOf(look.test)!;
  const orgs = [...new Map(models.map(item => [item.org, item])).values()].sort((a, b) => Number(b.home) - Number(a.home) || a.product.localeCompare(b.product, "zh")), spans = Object.fromEntries(COLUMNS.map(id => { const values = full.flatMap(item => valueOf(item, id) ?? []); return [id, [Math.min(...values), Math.max(...values)]]; })) as Record<MetricId, [number, number]>;
  const bar = (id: MetricId, value: number) => { const [low, high] = spans[id], log = metricOf(id)!.log, part = log ? (Math.log(value) - Math.log(low)) / (Math.log(high) - Math.log(low)) : (value - low) / (high - low); return Math.round(Math.max(.03, part) * 100); };
  const pin = (slug: string) => change({ pins: look.pins.includes(slug) ? look.pins.filter(item => item !== slug) : [...look.pins, slug].slice(0, MOST) });
  const pickAxis = (name: "x" | "y", label: string) => <label><span className="sr-only">{label}</span><select name={name} value={look[name]} onChange={event => { const next = event.target.value as MetricId; change(next === look[name === "x" ? "y" : "x"] ? { x: look.y, y: look.x } : { [name]: next }); }}>{AXES.map(id => <option key={id} value={id}>{metricOf(id)!.label}</option>)}</select></label>;
  const filtered = Boolean(look.q || look.org || FLAGS.some(([key]) => look[key]));
  return <div className="lab" ref={area}>
    <div className="lab-bar">
      <label className="lab-find"><Search size={16} aria-hidden="true" /><span className="sr-only">找型号</span><input name="q" type="search" value={look.q} onChange={event => change({ q: event.target.value })} placeholder="找型号，比如 Kimi" autoComplete="off" /></label>
      <label><span className="sr-only">哪一家</span><select name="org" value={look.org} onChange={event => change({ org: event.target.value })}><option value="">全部公司</option>{[true, false].map(home => <optgroup key={String(home)} label={home ? "国内" : "国外"}>{orgs.filter(item => item.home === home).map(item => <option key={item.org} value={item.org}>{item.product}</option>)}</optgroup>)}</select></label>
      {FLAGS.map(([key, label]) => <label key={key} className="lab-flag"><input type="checkbox" name={key} checked={look[key]} onChange={event => change({ [key]: event.target.checked })} />{label}</label>)}
      <p role="status">{list.length} 款{filtered && <button type="button" onClick={() => change({ q: "", org: "", home: false, open: false, see: false, long: false })}>不筛了</button>}</p>
    </div>
    <section className="lab-panel" aria-label="两项放在一起看">
      <header><div className="lab-axes"><h2>{pickAxis("y", "竖着看哪一项")}<span>对</span>{pickAxis("x", "横着看哪一项")}</h2><p aria-live="polite">{saying(list, look.x, look.y)}</p></div>
        <div className="lab-presets" role="group" aria-label="常看的几种">{PRESETS.map(([label, x, y]) => <button key={label} type="button" aria-pressed={look.x === x && look.y === y} onClick={() => change({ x, y })}>{label}</button>)}</div></header>
      <Plot models={list} x={look.x} y={look.y} pins={look.pins} onPin={pin} />
    </section>
    {pinned.length > 1 && <ModelSheet models={pinned} test={test.label} onDrop={pin} />}
    <section className="lab-panel lab-list" aria-labelledby="lab-list">
      <header><h2 id="lab-list">全部型号</h2><div className="lab-tools"><label>盲测看哪一项<select name="test" value={look.test} onChange={event => change({ test: event.target.value })}>{votes.map(group => <optgroup key={group.title} label={group.title}>{group.ids.map(id => <option key={id} value={id}>{testOf(id)!.label}</option>)}</optgroup>)}</select></label><label className="lab-order">按哪项排<select value={look.sort} onChange={event => change({ sort: event.target.value as MetricId, down: true })}>{COLUMNS.map(id => <option key={id} value={id}>{metricOf(id)!.label}</option>)}</select></label></div></header>
      <div className="lab-scroll" tabIndex={0} role="group" aria-label="型号表，可以左右滑"><table role="table" data-loading={loading || undefined}>
        <thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">型号</th>{COLUMNS.map(id => { const metric = metricOf(id)!, on = look.sort === id; return <th key={id} role="columnheader" scope="col" data-col={id} data-on={on || undefined} aria-sort={on ? (metric.better === "high") === look.down ? "descending" : "ascending" : undefined}><button type="button" title={`${metric.asks}。`} onClick={() => change({ sort: id, down: on ? !look.down : true })}>{metric.short}{id === "vote" && <small>{test.label}</small>}<i aria-hidden="true">{on ? (metric.better === "high") === look.down ? "↓" : "↑" : ""}</i></button></th>; })}<th role="columnheader" scope="col"><span className="sr-only">选来对比</span></th></tr></thead>
        <tbody role="rowgroup">{shown.map(item => <tr key={item.slug} role="row" data-home={item.home || undefined} data-pin={look.pins.includes(item.slug) || undefined}>
          <th role="rowheader" scope="row"><ToolMark name={item.product} size={28} /><span><Link href={`/models/${item.slug}`}>{item.name}</Link><small>{item.product}{item.open ? "，能自己装" : ""}</small></span></th>
          {COLUMNS.map(id => { const value = valueOf(item, id); return <td key={id} role="cell" data-col={id} data-on={look.sort === id || undefined} data-name={metricOf(id)!.short}>{value === null ? <span className="none">{id === "vote" && loading ? "…" : "—"}</span> : <><b>{show(id, value)}</b>{id !== "released" && id !== "context" && <i aria-hidden="true" style={{ "--w": `${bar(id, value)}%` } as CSSProperties} />}</>}</td>; })}
          <td role="cell"><label className="ranking-pick"><span className="sr-only">选 {item.name} 来对比</span><input type="checkbox" name="pin" value={item.slug} checked={look.pins.includes(item.slug)} disabled={!look.pins.includes(item.slug) && look.pins.length >= MOST} onChange={() => pin(item.slug)} /></label></td>
        </tr>)}</tbody></table></div>
      {!rows.length && <p className="lab-none">没有同时满足这些条件的型号。</p>}
      {rows.length > FIRST && <button className="go" type="button" onClick={() => setAll(!all)}>{all ? "收起" : `再看 ${rows.length - FIRST} 款`}</button>}
      {file === "fail" && !sent && <p className="notice warning" role="status">“{test.label}”这一项的盲测没取到，那一列先空着。<button type="button" className="text-link" onClick={() => fetchBoard(look.test)}>再取一次</button></p>}
      <p className="quiet">横杠是没查到，不是零分。条越长数越大，编造率和价钱是越短越好。盲测这一列现在看的是“{test.label}”：{test.asks}。</p>
    </section>
    {look.pins.length > 0 && <div className="lab-tray" role="status"><p>{pinned.length < 2 ? `选了 ${pinned[0]?.name ?? ""}，再选一款就能对比。` : glue("选了", pinned.map(item => item.name).join("、"))}</p><button type="button" className="go" onClick={() => change({ pins: [] })}>清空</button>{pinned.length > 1 && <a className="button" href="#side-by-side">看对比</a>}</div>}
  </div>;
}
