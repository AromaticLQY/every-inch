"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { searchPrompts, USE_NAME, type PromptItem, type PromptUse } from "@/lib/prompt-search";
import { Chip } from "./block";
import { useEarly } from "./early";
import { FillPrompt } from "./fill-prompt";
import { onHash } from "@/lib/hash";

/** 提示词架子：搜、按用处挑、点开就能填空复制。 */
export function PromptShelf({ items, start }: { items: PromptItem[]; start: { q: string; use: PromptUse | null } }) {
  const [q, setQ] = useState(start.q), [use, setUse] = useState(start.use), found = searchPrompts(items, q, use), scenes = [...new Set(found.map(item => item.scene))];
  function change(nextQ: string, nextUse: PromptUse | null) { setQ(nextQ); setUse(nextUse); const query = new URLSearchParams({ ...(nextQ.trim() ? { q: nextQ.trim() } : {}), ...(nextUse ? { use: nextUse } : {}) }).toString(); window.history.replaceState(null, "", `/prompts${query ? `?${query}` : ""}`); }
  const field = useEarly<HTMLInputElement>(input => { if (input.value !== q) change(input.value, use); });
  // 从搜索点过来的那一条，直接打开。
  useEffect(() => onHash(id => { const row = document.getElementById(id)?.querySelector("details"); if (row) { row.open = true; row.scrollIntoView({ block: "start" }); } }), []);
  return <div className="shelf">
    <form className="shelf-ask" role="search" action="/prompts" onSubmit={event => event.preventDefault()}><label className="sr-only" htmlFor="prompt-query">搜提示词</label><input ref={field} id="prompt-query" type="search" name="q" value={q} onChange={event => change(event.target.value, use)} placeholder="搜一句：合同、标题、挑错…" maxLength={60} autoComplete="off" />
      <div role="group" aria-label="按用处挑"><button type="button" aria-pressed={!use} onClick={() => change(q, null)}>全部</button>{(Object.keys(USE_NAME) as PromptUse[]).map(id => <button key={id} type="button" aria-pressed={use === id} onClick={() => change(q, use === id ? null : id)}>{USE_NAME[id]}</button>)}</div></form>
    <p className="sr-only" role="status">找到 {found.length} 条</p>
    {scenes.length ? scenes.map(scene => { const rows = found.filter(item => item.scene === scene); return <section key={scene} className="shelf-scene" data-scene={scene} aria-labelledby={`shelf-${scene}`}><h2 id={`shelf-${scene}`}><Chip scene={scene} size={44} /><Link href={`/picks/${scene}`}>{rows[0].label}</Link></h2>
      <ul>{rows.map(item => <li key={item.id} id={item.id}><details name="prompt" open={(q.trim() !== "" && found.length === 1) || undefined}><summary><b>{item.title}</b><span>{USE_NAME[item.use]}</span><small>{item.blanks ? `${item.blanks} 个空` : item.paste ? "贴材料" : "直接用"}</small></summary>
        <div className="shelf-open"><FillPrompt text={item.text} onCopy={() => {}} /><p className="shelf-check"><b>做完看一眼</b>{item.check}</p></div></details></li>)}</ul></section>; })
      : <div className="shelf-none"><h2>没有这一条</h2><p>换个词试试，或者先挑一件事，那里有整套做法。</p><p><button type="button" className="button" onClick={() => change("", null)}>看全部 {items.length} 条</button></p></div>}
  </div>;
}
