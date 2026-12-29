"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { NEEDS, pickTools, readWish, sayWish, WISH_KEYS, type Need, type ToolLine, type Wish } from "@/lib/tool-line";
import { useAsked } from "./asked";
import { Chip } from "./block";
import { useEarly } from "./early";
import { ToolLineRow } from "./tool-line";
import { inSite } from "@/lib/mode";

/** 工具架子：点条件、点要做的事，当场就剩下符合的。地址跟着变，发给别人看到的一样。 */
export function ToolShelf({ items, groups, things, children }: { /** 条件没核过的那几家，只在没设条件时摆出来。 */ children: ReactNode; items: ToolLine[]; groups: { id: string; title: string }[]; things: { slug: string; short: string }[] }) {
  const [wish, setWish] = useAsked(WISH_KEYS, ask => readWish(ask, things)), found = pickTools(items, wish), busy = wish.needs.length > 0 || wish.thing !== null || wish.q.trim() !== "";
  function change(next: Partial<Wish>) {
    const now = { ...wish, ...next }, query = new URLSearchParams({ ...(now.thing && { for: now.thing }), ...(now.needs.length && { need: now.needs.join(",") }), ...(now.q.trim() && { find: now.q.trim() }) }).toString();
    setWish(now, `${window.location.pathname}${query ? `?${query}` : ""}`);
  }
  const area = useEarly<HTMLFormElement>(form => {
    const needs = [...form.querySelectorAll<HTMLInputElement>("[name=need]:checked")].map(field => field.value as Need), thing = form.querySelector<HTMLInputElement>("[name=for]:checked")?.value || null, q = form.querySelector<HTMLInputElement>("[type=search]")!.value;
    if (needs.join() !== wish.needs.join() || thing !== wish.thing || q !== wish.q) change({ needs, thing, q });
  });
  // 手机上这一排要横着滑，选中的那件先滑到眼前。
  const bar = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { const row = bar.current, on = row?.querySelector<HTMLElement>("label:has(:checked)"); if (row && on) row.scrollLeft = on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2; }, []);
  // 一款都不剩的时候，说清楚去掉哪一条就有了。
  const ways = found.length ? [] : [...wish.needs.map(need => ({ label: NEEDS.find(([id]) => id === need)![1], next: { needs: wish.needs.filter(item => item !== need) } as Partial<Wish> })), ...(wish.thing ? [{ label: things.find(item => item.slug === wish.thing)?.short ?? "", next: { thing: null } as Partial<Wish> }] : []), ...(wish.q.trim() ? [{ label: `“${wish.q.trim()}”`, next: { q: "" } as Partial<Wish> }] : [])].map(way => ({ ...way, count: pickTools(items, { ...wish, ...way.next }).length })).filter(way => way.count);
  return <div className="tool-shelf">
    <header className="page-top"><h1>{sayWish(wish, found.length, things)}</h1></header>
    <form ref={area} role="search" action={inSite("/tools")} onSubmit={event => event.preventDefault()}>
      <fieldset className="tool-things"><legend>要做什么</legend><div ref={bar}><label><input type="radio" name="for" value="" checked={wish.thing === null} onChange={() => change({ thing: null })} />都看</label>{things.map(item => <label key={item.slug} data-scene={item.slug}><input type="radio" name="for" value={item.slug} checked={wish.thing === item.slug} onChange={() => change({ thing: item.slug })} /><Chip scene={item.slug} size={15} />{item.short}</label>)}</div></fieldset>
      <fieldset className="tool-needs"><legend>必须满足</legend><div>{NEEDS.map(([id, label]) => <label key={id}><input type="checkbox" name="need" value={id} checked={wish.needs.includes(id)} onChange={event => change({ needs: NEEDS.map(([need]) => need).filter(need => need === id ? event.target.checked : wish.needs.includes(need)) })} />{label}</label>)}</div></fieldset>
      <div className="tool-find"><label htmlFor="tool-find">知道名字</label><input id="tool-find" type="search" name="find" value={wish.q} onChange={event => change({ q: event.target.value })} placeholder="直接搜，比如 Kimi" maxLength={60} autoComplete="off" />{busy && <button type="button" className="go" onClick={() => change({ needs: [], thing: null, q: "" })}>条件全清掉</button>}</div>
    </form>
    <p className="sr-only" role="status">{busy ? found.length ? `剩 ${found.length} 款` : "一款都不剩" : `${items.length} 款`}</p>
    {ways.length > 0 && <p className="tool-ways">去掉一条就有：{ways.map(way => <button key={way.label} type="button" onClick={() => change(way.next)}>{way.label}<span>{way.count} 款</span></button>)}</p>}
    {groups.map(group => { const list = found.filter(item => item.group === group.id); return list.length > 0 && <section key={group.id} className="tool-group" aria-labelledby={`group-${group.id}`}><h2 id={`group-${group.id}`}>{group.title}</h2><ul className="tool-lines">{list.map(item => <ToolLineRow key={item.id} item={item} thing={wish.thing} />)}</ul></section>; })}
    {!busy && children}
  </div>;
}
