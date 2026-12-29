"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { accountsOf, castOf, CREW_KEYS, memberAt, readCrew, seatsOf, type Benches, type Crew, type CrewSide, type Leg, type Seat } from "@/lib/crew";
import { onHash } from "@/lib/hash";
import { emWidth } from "@/lib/shapes";
import type { ThingDetail } from "@/lib/things";
import { fromOf, inline } from "@/lib/tools";
import { glue, joinNames } from "@/lib/words";
import { useAsked } from "./asked";
import { Chip } from "./block";
import { useEarly } from "./early";
import { FillPrompt } from "./fill-prompt";
import { fetchThing, useThing } from "./thing-store";
import { ToolMark } from "./tool-mark";
import { inSite } from "@/lib/mode";

const SEATS: Seat[] = ["pick", "chat", "swap"], ASK: Record<Seat, string> = { pick: "主力换一款", chat: "你平时聊的是哪个", swap: "换谁来挑错" };
const SIDE: [CrewSide, string][] = [["home", "只用国内的"], ["away", "国外的也能用"]];

/** 几个 AI 接力。挑一件事，人就排好了；点哪一棒，下面就是那一步的提示词。人可以换，地址跟着变。 */
export function CrewBoard({ crews, benches, detail }: { crews: Crew[]; benches: Benches; /** 进来就亮着的那件，服务器先带来。 */ detail: ThingDetail }) {
  const [now, setNow] = useAsked(CREW_KEYS, ask => readCrew(ask, crews)), [spot, setSpot] = useState({ slug: now.slug, at: 0 }), at = spot.slug === now.slug ? spot.at : 0, setAt = (next: number) => setSpot({ slug: now.slug, at: next }), [copied, setCopied] = useState<"" | "done" | "fail">(""), crew = crews.find(item => item.slug === now.slug)!;
  const seats = seatsOf(crew, benches, now.side), cast = castOf(seats, now.choice), leg = crew.legs[at], one = memberAt(leg, cast), fetched = useThing(crew.slug === detail.slug ? null : crew.slug), ready = crew.slug === detail.slug ? detail : fetched, used = accountsOf(crew, cast);
  function change(next: Partial<typeof now>) {
    const all = { ...now, ...next }; if (next.slug && next.slug !== now.slug) all.choice = {};
    if (next.side && next.side !== now.side) all.choice = {};
    setCopied(""); setNow(all, `${window.location.pathname}?${new URLSearchParams({ do: all.slug, ...(all.side === "away" && { from: "away" }), ...Object.fromEntries(SEATS.flatMap(seat => all.choice[seat] ? [[seat, all.choice[seat]!]] : [])) })}`);
  }
  const area = useEarly<HTMLFormElement>(form => { const slug = form.querySelector<HTMLInputElement>("[name=do]:checked")?.value, side = form.querySelector<HTMLInputElement>("[name=from]:checked")?.value as CrewSide | undefined; if ((slug && slug !== now.slug) || (side && side !== now.side)) change({ slug: slug ?? now.slug, side: side ?? now.side }); });
  useEffect(() => { if (now.slug !== detail.slug) fetchThing(now.slug); }, [now.slug, detail.slug]);
  // 以前的地址是 /stacks#deck 这种，照样认。
  const jump = useRef(change); useEffect(() => { jump.current = change; });
  useEffect(() => onHash(id => { if (crews.some(item => item.slug === id)) jump.current({ slug: id }); }), [crews]);
  const bar = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { const row = bar.current, on = row?.querySelector<HTMLElement>("label:has(:checked)"); if (row && on) row.scrollLeft = on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2; }, [now.slug]);

  const nameOf = (item: Leg) => memberAt(item, cast)?.name ?? (item.duty === "soft" ? item.where : "你"), sideOf = (item: Leg) => item.duty === "self" ? "self" : fromOf(nameOf(item)) ?? "home";
  const soft = crew.legs.filter(item => item.duty === "soft").map(item => item.where), names = [...soft, ...used.map(item => item.name)], free = used.filter(item => item.free);
  const seat = leg.duty === "self" || leg.duty === "soft" ? null : leg.duty, prompt = ready && ready !== "fail" ? ready.steps[at]?.prompt : undefined;
  async function copyAll() {
    if (!ready || ready === "fail") return;
    const text = [crew.title, ...crew.legs.map((item, index) => `${index + 1}. ${item.title}：${nameOf(item)}${item.duty === "self" ? `（${item.where}）` : ""}\n做完手里有：${item.hand}\n往下走之前看一眼：${item.check}${ready.steps[index]?.prompt ? `\n\n${ready.steps[index].prompt}` : ""}`)].join("\n\n----\n\n");
    try { await navigator.clipboard.writeText(text); setCopied("done"); } catch { setCopied("fail"); }
  }
  return <div className="crew" data-scene={crew.slug}>
    <form ref={area} action={inSite("/stacks")} onSubmit={event => event.preventDefault()}>
      <fieldset className="crew-things"><legend className="sr-only">哪件事</legend><div ref={bar}>{crews.map(item => <label key={item.slug} data-scene={item.slug} onPointerEnter={() => fetchThing(item.slug)}><input type="radio" name="do" value={item.slug} checked={item.slug === crew.slug} onChange={() => change({ slug: item.slug })} /><Chip scene={item.slug} size={15} />{item.label}</label>)}</div></fieldset>
    <header className="crew-head"><h2>{crew.title}</h2><p role="status">{`${crew.legs.length} 步，用到${names.length > 1 ? ` ${names.length} 款：` : ""}${glue("", names.length > 1 ? joinNames(names) : inline(names[0]))}。`}{free.length === used.length ? soft.length ? `${glue("", joinNames(free.map(item => item.name)), "有免费版")}。` : names.length > 1 ? "都有免费版。" : "有免费版。" : ""}</p>
      <fieldset className="crew-from"><legend className="sr-only">能用哪些</legend><div>{SIDE.map(([id, label]) => <label key={id}><input type="radio" name="from" value={id} checked={now.side === id} onChange={() => change({ side: id })} />{label}</label>)}</div></fieldset></header>
    </form>
    <ol className="crew-track" key={`${crew.slug}-${now.side}`} style={{ "--n": crew.legs.length } as CSSProperties}>
      {crew.legs.map((item, index) => { const name = nameOf(item); return <li key={item.title} style={{ "--i": index } as CSSProperties}>
        <button type="button" data-by={sideOf(item)} aria-pressed={index === at} aria-controls="crew-now" onClick={() => setAt(index)}><span className="crew-step">{item.title}</span><b key={name} style={{ "--w": emWidth(name) } as CSSProperties}>{name}</b></button>
        {index < crew.legs.length - 1 && <span className="crew-hand"><span className="sr-only">交给下一步：</span>{item.hand}</span>}
      </li>; })}
      <li className="crew-end" style={{ "--i": crew.legs.length } as CSSProperties}><span>最后拿到</span><Chip scene={crew.slug} size={46} /><b>{crew.legs.at(-1)!.hand}</b></li>
    </ol>
    <section className="crew-now" id="crew-now" aria-labelledby="crew-now-title">
      <div className="crew-who" data-by={sideOf(leg)}>
        <p>第 {at + 1} 步，{leg.duty === "self" ? "你自己来" : glue("交给", nameOf(leg))}</p><h3 id="crew-now-title">{leg.title}</h3>
        <p>{leg.why}</p>
        {one && <p className="crew-because"><b>{one.when}</b>{one.because}</p>}
        {seat && seats[seat].length > 1 && <fieldset><legend>{ASK[seat]}</legend><div>{seats[seat].map(item => { const same = seat === "swap" && item.org === cast.pick?.org; return <button key={item.name} type="button" aria-pressed={item.name === one?.name} disabled={same} title={same ? "和动手的是同一家，挑不出自己的错" : item.when} onClick={() => change({ choice: { ...now.choice, [seat]: item.name } })}><ToolMark name={item.name} size={24} />{item.name}</button>; })}</div></fieldset>}
        <dl><div><dt>做完先看一眼</dt><dd>{leg.check}</dd></div><div><dt>{at < crew.legs.length - 1 ? "交给下一步" : "最后拿到"}</dt><dd>{leg.hand}</dd></div></dl>
      </div>
      <div className="crew-do">
        {ready === "fail" ? <p className="notice error" role="status">这一步的提示词没取到。<button type="button" className="text-link" onClick={() => fetchThing(crew.slug)}>再取一次</button></p>
        : !ready ? <div className="crew-wait" aria-hidden="true" />
        : prompt ? <FillPrompt key={`${crew.slug}-${at}`} text={prompt} onCopy={() => undefined}>{one?.url && <a className="button secondary" href={one.url} target="_blank" rel="noopener noreferrer">去{inline(one.name)}贴上</a>}</FillPrompt>
        : <p className="crew-self">{leg.duty === "self" || leg.duty === "soft" ? leg.where.replace(/，先别开 AI$/, "") : "接着上一步的对话往下做"}<span>这一步没有提示词。</span></p>}
        <p className="crew-go">{at < crew.legs.length - 1 && <button type="button" className="button" onClick={() => setAt(at + 1)}>下一步：{crew.legs[at + 1].title}</button>}<button type="button" className="button secondary" onClick={() => void copyAll()}>{copied === "done" ? "复制好了" : "整套复制带走"}</button><Link className="go" href={`/picks/${crew.slug}`}>看这件事的全部</Link><span role="status">{copied === "fail" ? "没复制上，换个浏览器再试" : ""}</span></p>
      </div>
    </section>
    <p className="crew-enough"><b>什么时候一个就够</b>{crew.enough}</p>
  </div>;
}
