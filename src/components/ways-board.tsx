"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { onHash } from "@/lib/hash";
import { round2 } from "@/lib/arena";
import { KIND, monthly, SKILL, WAYS, type Kind, type Skill, type Way } from "../../content/ways";

const LOW = 3, HIGH = 6; // 一千到一百万，每往右一格翻十倍
const at = (value: number) => `${round2(Math.min(1, Math.max(0, (Math.log10(value) - LOW) / (HIGH - LOW))) * 100)}%`;
const TICKS: [number, string][] = [[1_000, "1 千"], [10_000, "1 万"], [100_000, "10 万"], [1_000_000, "100 万"]];
const Out = ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;

function Detail({ way }: { way: Way }) {
  const numbers = [...way.shown.map(item => `${item.who}：${item.raw}`), ...way.also];
  return <div className="way-detail">
    <div><h3>卖什么</h3><p>{way.sells}</p><h3>难在哪</h3><p>{way.hard}</p></div>
    <div><h3>他们晒出来的数</h3><ul>{numbers.map(item => <li key={item}>{item}</li>)}</ul></div>
    <div>{way.stop ? <div className="way-stop"><h3>先看条款</h3><p>{way.stop.text}</p><p className="source-line">{way.stop.links.map(item => <Out key={item.href} href={item.href}>{item.label}</Out>)}</p></div> : <>
      {way.first && <div className="way-first"><h3>这周就能试的第一步</h3><p>{way.first.text}</p>{way.first.href && <Link className="go" href={way.first.href}>{way.first.link}</Link>}</div>}
      <h3>用哪个 AI</h3><p className="source-line">{way.ai.map(item => <Link key={item.href} href={item.href}>{item.label}</Link>)}</p>
      <h3>往前翻谁的帖子</h3><ul className="way-people">{way.people.map(item => <li key={item.handle}><Out href={`https://x.com/${item.handle}`}>{item.name}</Out><span>{item.why}</span></li>)}</ul></>}</div>
  </div>;
}

/** 十三条路放在一把尺子上：怎么收钱、别人晒过多少。点开一条看难处和第一步。 */
export function WaysBoard() {
  const [kind, setKind] = useState<Kind | null>(null), [skill, setSkill] = useState<Skill | null>(null), [open, setOpen] = useState<string | null>("site");
  useEffect(() => onHash(id => { const way = WAYS.find(item => `way-${item.id}` === id); if (way) { setOpen(way.id); document.getElementById(id)?.parentElement?.scrollIntoView({ block: "start" }); } }), []);
  const list = WAYS.filter(item => (!kind || item.kind === kind) && (!skill || item.skills.includes(skill)));
  return <div className="ways">
    <div className="arena-bar">
      <div className="arena-tests"><div role="group" aria-label="靠什么收钱"><button type="button" aria-pressed={!kind} onClick={() => setKind(null)}>全部</button>{(Object.keys(KIND) as Kind[]).map(item => <button key={item} type="button" aria-pressed={kind === item} onClick={() => setKind(kind === item ? null : item)}>{KIND[item].name}</button>)}</div></div>
      <div className="arena-filter"><div role="group" aria-label="我擅长"><button type="button" aria-pressed={!skill} onClick={() => setSkill(null)}>不限</button>{(Object.keys(SKILL) as Skill[]).map(item => <button key={item} type="button" aria-pressed={skill === item} onClick={() => setSkill(skill === item ? null : item)}>{SKILL[item]}</button>)}</div></div>
    </div>
    <div className="ways-panel">
      <div className="ways-head" aria-hidden="true"><span>做什么</span><span>怎么收钱</span><span className="ways-axis">{TICKS.map(([value, text]) => <i key={value} style={{ left: at(value) }}>{text}</i>)}</span></div>
      {list.length ? <ul>{list.map(way => { const on = open === way.id; return <li key={way.id} data-open={on || undefined}>
        <button type="button" aria-expanded={on} aria-controls={`way-${way.id}`} onClick={() => setOpen(on ? null : way.id)}>
          <span className="way-name"><b>{way.name}</b><small>{KIND[way.kind].name}，文章里 {way.count} 人</small></span><span className="way-charge">{way.charges}</span>
          <span className="way-plot">{TICKS.map(([value]) => <i key={value} style={{ left: at(value) }} />)}{way.shown.length ? way.shown.map(item => <em key={item.who + item.amount} data-kept={item.kept || undefined} title={`${item.who}：${item.raw}`} style={{ left: at(monthly(item)) }} />) : <small>没晒过能按月算的数</small>}<span className="sr-only">{way.shown.length > 0 && `晒过 ${way.shown.length} 个能按月算的数，点开看`}</span></span>
          <ChevronDown size={18} aria-hidden="true" />
        </button>
        <div id={`way-${way.id}`} hidden={!on}>{on && <Detail way={way} />}</div>
      </li>; })}</ul> : <p className="ways-none">这两个条件碰不到一起，换一个试试。</p>}
    </div>
    <div className="arena-key is-ways"><span data-hollow="">一个点是一个人晒的每月收入，没扣成本</span><span data-kept="">扣掉成本以后的</span></div>
  </div>;
}
