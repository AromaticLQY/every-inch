"use client";

import Link from "next/link";
import { startTransition, useEffect, useLayoutEffect, useRef, useState, ViewTransition, type CSSProperties, type MouseEvent } from "react";
import { shapeStyle, Chip } from "./block";
import { DoIt } from "./do-it";
import type { Pile } from "./pile";
import { QuickGo } from "./quick-go";
import { fetchThing, useProgress, useThing, type Progress } from "./thing-store";
import { emWidth } from "@/lib/shapes";
import type { Side, Thing, ThingDetail } from "@/lib/things";
import { glue, joinNames } from "@/lib/words";
import { inSite } from "@/lib/mode";
import { useAddress } from "./address";

const still = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const plain = (event: MouseEvent) => !(event.ctrlKey || event.metaKey || event.shiftKey || event.button);
/** 地址是唯一的状态：选了哪件事写在 ?do= 里，后退回到积木，刷新和分享都是同一个答案。 */
const visit = (slug: string | null) => {
  jump = true; const query = new URLSearchParams(window.location.search); query.delete("test"); query.delete("for"); if (slug) query.set("do", slug); else query.delete("do");
  startTransition(() => window.history.pushState(null, "", inSite(query.size ? `/?${query}` : "/")));
};
/** 自己点的才回到顶上看答案；按后退的，浏览器会回到原来的位置。 */
let jump = false;

/** 首页前两屏。先问手上是什么事；点一块，马上分成国内、国外两半，各给一个答案。 */
export function Opening({ things, detail }: { things: Thing[]; /** 地址里点了名的那件，服务器先带来。 */ detail: ThingDetail | null }) {
  const asked = useAddress().get("do"), thing = things.find(item => item.slug === asked) ?? null, fetched = useThing(thing?.slug ?? null);
  // 点过的那块没了，焦点会掉回页面开头。用键盘和读屏的人，要接在答案上。
  useLayoutEffect(() => { if (!jump) return; jump = false; scrollTo({ top: 0, behavior: "instant" }); if (document.activeElement === document.body) document.getElementById("split-title")?.focus({ preventScroll: true }); }, [asked]);
  useEffect(() => {
    if (thing && detail?.slug !== thing.slug) fetchThing(thing.slug);
  }, [thing, detail]);
  if (!thing) return <Blocks things={things} />;
  const ready = detail?.slug === thing.slug ? detail : fetched;
  return <><Split thing={thing} things={things} detail={ready === "fail" ? null : ready ?? null} />{ready === "fail" ? <p className="container notice error" role="status">这件事的步骤没取到。<button type="button" className="text-link" onClick={() => fetchThing(thing.slug)}>再取一次</button></p> : ready ? <DoIt key={thing.slug} thing={thing} detail={ready} onGo={visit} /> : <div className="do-wait" aria-hidden="true" data-scene={thing.slug} />}</>;
}

/** 十三块积木。没有脚本时就是十三个链接，点了照样到答案。 */
function Blocks({ things }: { things: Thing[] }) {
  const field = useRef<HTMLUListElement>(null), pile = useRef<Pile | null>(null), [picked, setPicked] = useState<string | null>(null), last = useProgress()[0];
  useEffect(() => {
    const area = field.current; if (!area || still()) return;
    let live = true, size = area.clientWidth, again = 0;
    const begin = () => { void import("./pile").then(part => part.startPile(area)).then(made => { if (live) pile.current = made; else made.stop(); }, () => { /* 引擎没取到，积木就排着，照样能点 */ }); };
    begin();
    const resize = () => { if (area.clientWidth === size) return; size = area.clientWidth; clearTimeout(again); again = window.setTimeout(() => { pile.current?.stop(); pile.current = null; begin(); }, 260); };
    addEventListener("resize", resize);
    return () => { live = false; clearTimeout(again); removeEventListener("resize", resize); pile.current?.stop(); pile.current = null; };
  }, []);
  function pick(event: MouseEvent, slug: string) {
    if (!plain(event)) return;
    event.preventDefault(); if (picked) return;
    setPicked(slug); fetchThing(slug); pile.current?.release(slug); setTimeout(() => visit(slug), pile.current ? 300 : 0);
  }
  return <section className="blocks" aria-labelledby="blocks-title">
    {last ? <Again last={last} thing={things.find(item => item.slug === last.slug)} /> : <><h1 id="blocks-title">手上是什么事？</h1><p>点一块，马上告诉你用哪个 AI。</p></>}
    <ul ref={field} data-picked={picked ? "" : undefined}>{things.map(item => <li key={item.slug}><ViewTransition name={`thing-${item.slug}`} share="fly" default="none"><a className="block" href={inSite(`/?do=${item.slug}`)} data-block={item.slug} data-scene={item.slug} data-on={picked === item.slug || undefined} draggable={false} style={shapeStyle(item.slug)} onPointerEnter={() => fetchThing(item.slug)} onFocus={() => fetchThing(item.slug)} onClick={event => pick(event, item.slug)}><span>{item.label}</span></a></ViewTransition></li>)}</ul>
  </section>;
}
const day = (at: string) => { const date = new Date(at); return `${date.getMonth() + 1} 月 ${date.getDate()} 日`; };
/** 第二次来：先说上次做到哪，推荐变没变，再给一个接着做的按钮。 */
function Again({ last, thing }: { last: Progress; thing?: Thing }) {
  const lead = thing?.home.product;
  return <><h1 id="blocks-title">{last.done ? `${glue(last.label, "做完了")}，下一件？` : `接着${last.label}？`}</h1>
    <p>{last.done ? `${glue(`${day(last.at)}做完的，当时用的是`, last.say)}。` : `${day(last.at)}停在第 ${last.step + 1} 步“${last.title}”，${glue("用的是", last.say)}。`}{lead && `${glue("这件事现在国内最靠前的是", lead)}。`}</p>
    <p className="again"><a className="button" href={inSite(`/?do=${last.slug}&for=${last.case}`)} onClick={event => { if (!plain(event)) return; event.preventDefault(); visit(last.slug); }}>{last.done ? "再做一次" : "接着做"}</a><span>也可以点一块，换件事。</span></p></>;
}

const other = (side: Side) => side.ties.length ? `${glue("算上误差，和", side.ties.length > 3 ? side.ties.slice(0, 2).join("、") : joinNames(side.ties), side.ties.length > 3 ? `等 ${side.ties.length} 家分不出高下` : "分不出高下")}` : "这一边单独领先";
/** 两半的宽窄，就是真人选它们的次数。 */
function Split({ thing, things, detail }: { thing: Thing; things: Thing[]; detail: ThingDetail | null }) {
  const bar = useRef<HTMLUListElement>(null);
  // 手机上这一排装不下十三件，选中的那件挪到中间来，看得见自己在哪。
  useLayoutEffect(() => { const row = bar.current, at = row?.querySelector<HTMLElement>("[aria-current]"); if (row && at) row.scrollLeft += at.getBoundingClientRect().left + at.offsetWidth / 2 - innerWidth / 2; }, [thing.slug]);
  return <section className="split" aria-labelledby="split-title">
    <h1 id="split-title" tabIndex={-1}><span>我要<ViewTransition name={`thing-${thing.slug}`} share="fly" default="none"><span className="token" data-scene={thing.slug}>{thing.label}</span></ViewTransition>，</span><wbr /><span>用哪个 AI？</span></h1>
    <div className="split-sides">{(["home", "away"] as const).map(from => { const side = thing[from]; return <div key={from} className="split-side" data-from={from} style={{ flexGrow: side.times, "--n": emWidth(side.product) } as CSSProperties}>
      <p className="split-who">{from === "home" ? "国内直接能用的" : "国外的"}</p>
      <p className="split-times"><b>{side.times}</b> 次<span>真人盲选一百次，大约选它这么多次</span></p>
      <p className="split-name" key={side.product}>{side.product}</p>
      <p className="split-ties">{side.model}。{thing.close && from === "home" ? "算上误差，两边分不出高下" : other(side)}。</p>
      <QuickGo key={thing.slug} thing={thing} detail={detail} from={from} />
    </div>; })}</div>
    <div className="swap-bar">
      <nav aria-label="换一件事"><ul ref={bar}>{things.map(item => <li key={item.slug}><a href={inSite(`/?do=${item.slug}`)} aria-current={item.slug === thing.slug ? "true" : undefined} data-scene={item.slug} onPointerEnter={() => fetchThing(item.slug)} onFocus={() => fetchThing(item.slug)} onClick={event => { if (!plain(event)) return; event.preventDefault(); visit(item.slug); }}><Chip scene={item.slug} size={15} />{item.label}</a></li>)}</ul></nav>
      <p>数来自 Arena 的“{thing.test.label}”盲测，两份答案不写名字。{thing.fit}<Link href="#board">看完整名次</Link></p>
    </div>
  </section>;
}
