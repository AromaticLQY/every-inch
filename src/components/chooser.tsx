"use client";

import { Star, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useAsked } from "@/components/asked";
import { fetchBoard, useBoards } from "@/components/board-file";
import { CopyLink } from "@/components/copy-link";
import { useEarly } from "@/components/early";
import { ToolMark } from "@/components/tool-mark";
import { TEST_GROUPS, testOf } from "@/lib/arena-tests";
import { because, CAPS, choose, MOST_TASKS, NEED_KEYS, PRESETS, readNeeds, type Entrant, type Fact, type Needs, type Slim } from "@/lib/choose";
import { fromOrg, productName } from "@/lib/makers";
import type { BoardFile } from "@/lib/model-types";
import { money } from "@/lib/price";
import { glue } from "@/lib/words";

function address(needs: Needs): string {
  const query = new URLSearchParams({ for: needs.tasks.join(",") });
  if (needs.star) query.set("star", needs.star);
  if (needs.way === "api") query.set("way", "api");
  for (const key of ["home", "free", "sell", "open", "long"] as const) if (needs[key]) query.set(key, "1");
  if (needs.cap) query.set("cap", String(needs.cap));
  return `?${query}`;
}
const APP: ["home" | "free" | "sell", string, string][] = [["home", "国内直接能用", "不用额外条件就能打开"], ["free", "有免费版", "先试再说"], ["sell", "做出来的能拿去卖", "看的是各家的协议"]];
const API: ["home" | "open" | "long", string, string][] = [["home", "国内直接能用", "接口不用额外条件"], ["open", "能下载下来自己装", "材料不出自己的机器"], ["long", "一次能读 100 万 token", "整本书、整个项目丢进去"]];
const logo = (item: Entrant) => item.names[0] ?? productName(item.org, "text");

/** 几条小条：每件事各得多少。 */
function Marks({ item, tasks }: { item: Entrant; tasks: string[] }) {
  return <ul className="pick-marks">{tasks.map((id, index) => { const mark = item.marks[index]; return <li key={id} data-top={mark?.top || undefined}><span>{testOf(id)!.label}</span><i aria-hidden="true" style={{ "--w": `${mark ? Math.max(2, Math.round(mark.points)) : 0}%` } as CSSProperties} /><b>{mark ? mark.top ? "第一梯队" : `第 ${mark.place}` : "没上榜"}</b></li>; })}</ul>;
}

export function Chooser({ files, facts, models }: { /** 一开始就选中的几项，服务器先把数带过来。 */ files: Record<string, BoardFile>; facts: Record<string, Fact>; models: Slim[] }) {
  const [needs, setNeeds] = useAsked(NEED_KEYS, readNeeds), [more, setMore] = useState(false), fetched = useBoards(needs.tasks);
  const ready = Object.fromEntries(needs.tasks.flatMap(id => { const file = files[id] ?? fetched[id]; return typeof file === "object" ? [[id, file]] : []; })), waiting = needs.tasks.some(id => !ready[id] && fetched[id] !== "fail"), failed = needs.tasks.filter(id => !ready[id] && fetched[id] === "fail");
  function change(next: Partial<Needs>) {
    const now = { ...needs, ...next }; if (now.star && !now.tasks.includes(now.star)) now.star = null;
    setNeeds(now, `${window.location.pathname}${address(now)}`); setMore(false);
  }
  useEffect(() => { for (const id of needs.tasks) if (!files[id]) fetchBoard(id); }, [needs.tasks, files]);
  // 窄屏上答案在条件下面老远。还没滑到它的时候，先在屏幕底下说一声是谁，改一下条件就跟着变。
  const spot = useRef<HTMLDivElement>(null), [seen, setSeen] = useState(true);
  useEffect(() => { const look = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting || entry.boundingClientRect.top < 0), { rootMargin: "0px 0px -140px" }); if (spot.current) look.observe(spot.current); return () => look.disconnect(); }, []);
  const area = useEarly<HTMLDivElement>(box => {
    const next: Partial<Needs> = {};
    for (const field of box.querySelectorAll<HTMLInputElement>("input[type=checkbox]")) { const key = field.name as "home" | "free" | "sell" | "open" | "long"; if (field.checked !== needs[key]) next[key] = field.checked; }
    const way = box.querySelector<HTMLInputElement>("[name=way]:checked")?.value as Needs["way"] | undefined; if (way && way !== needs.way) next.way = way;
    if (Object.keys(next).length) change(next);
  });
  const tasks = needs.tasks.filter(id => ready[id]), answer = choose({ ...needs, tasks }, ready, facts, models), [lead, ...others] = answer.ranked, tied = others.filter(item => item.tied).slice(0, 3), shown = others.slice(0, more ? 20 : 7), full = needs.tasks.length >= MOST_TASKS;
  const toggle = (id: string) => change({ tasks: needs.tasks.includes(id) ? needs.tasks.filter(item => item !== id) : full ? needs.tasks : [...needs.tasks, id] });
  const preset = PRESETS.find(item => item.tasks.join() === needs.tasks.join()), api = needs.way === "api", prices = lead ? lead.names.flatMap(name => facts[name]?.pricing ? [{ name, pricing: facts[name].pricing }] : []) : [], far = lead && others[0] && !others[0].tied;
  const href = (item: Entrant) => item.model ? `/models/${item.model.slug}` : `/tools/${facts[item.names[0]]?.key ?? item.org}`;
  const versus = api ? `/models?pin=${answer.ranked.slice(0, 3).map(item => item.id).join(",")}#side-by-side` : `/versus?t=${answer.ranked.slice(0, 3).map(item => facts[item.names[0]]?.key ?? item.org).join(",")}`;
  const partial = answer.partial.filter(item => item.missing.length === 1 && tasks.length > 1);
  const blocked = answer.blocked.filter(item => !lead || item.total! >= lead.total! - 25).slice(0, 5);
  return <div className="chooser" ref={area}>
    <form className="chooser-ask" onSubmit={event => event.preventDefault()}>
      <fieldset><legend>要它做什么</legend>
        <div className="pick-presets">{PRESETS.map(item => <button key={item.label} type="button" aria-pressed={item === preset} onPointerEnter={() => item.tasks.forEach(fetchBoard)} onClick={() => change({ tasks: item.tasks })}>{item.label}</button>)}</div>
        <div className="pick-tasks"><p>{needs.tasks.length ? "现在看这几项成绩。点星星，那一件算双份。" : "还没选。点上面一种活，或者从下面挑。"}</p><ul>{needs.tasks.map(id => <li key={id} data-star={needs.star === id || undefined}><button type="button" aria-pressed={needs.star === id} aria-label={`${testOf(id)!.label}最要紧`} onClick={() => change({ star: needs.star === id ? null : id })}><Star size={16} aria-hidden="true" /></button><span>{testOf(id)!.label}</span><button type="button" aria-label={`不看${testOf(id)!.label}`} onClick={() => toggle(id)}><X size={15} aria-hidden="true" /></button></li>)}</ul></div>
        <details className="pick-all"><summary>自己挑，最多三件</summary>{TEST_GROUPS.map(group => <div key={group.title} role="group" aria-label={group.title}><p className="pick-group-title">{group.title}</p>{group.ids.map(id => <button key={id} type="button" aria-pressed={needs.tasks.includes(id)} disabled={full && !needs.tasks.includes(id)} onPointerEnter={() => fetchBoard(id)} onClick={() => toggle(id)}>{testOf(id)!.label}</button>)}</div>)}</details>
      </fieldset>
      <fieldset><legend>怎么用它</legend><div className="pick-way">{([["app", "在网页和手机上聊"], ["api", "接进自己的程序"]] as const).map(([way, label]) => <label key={way}><input type="radio" name="way" value={way} checked={needs.way === way} onChange={() => change({ way })} />{label}</label>)}</div></fieldset>
      <fieldset><legend>有什么条件</legend>
        {(api ? API : APP).map(([key, label, hint]) => <label key={key} className="pick-need"><input type="checkbox" name={key} checked={needs[key]} onChange={event => change({ [key]: event.target.checked })} /><span>{label}<small>{hint}</small></span></label>)}
        {api && <label className="pick-cap">一份活最多花多少<select value={needs.cap} onChange={event => change({ cap: Number(event.target.value) })}>{CAPS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>}
      </fieldset>
    </form>
    <div className="chooser-answer" id="pick-answer" ref={spot} data-loading={waiting || undefined}>
      {failed.length > 0 && <p className="notice warning" role="status">{failed.map(id => testOf(id)!.label).join("、")}的成绩没取到，下面没算进去。<button type="button" className="go" onClick={() => failed.forEach(fetchBoard)}>再取一次</button></p>}
      {!needs.tasks.length ? <p className="pick-none">先选要它做什么，答案就出在这里。</p> : lead ? <>
        <section className="pick-lead" data-from={fromOrg(lead)} aria-live="polite">
          <p>{tied.length ? "这几家分不出高下，先试这个" : far ? "最合适的是" : "先试这个"}</p>
          <h2><Link href={href(lead)}>{lead.name}</Link></h2>
          {!api && <p className="pick-model">{[...new Set(lead.marks.map(mark => mark!.model))].join("、")}</p>}
          <p className="pick-why">{because(lead, tasks)}{tied.length > 0 && `${glue(tied.map(item => item.name).join("、"), "算上误差和它一样好，哪个顺手用哪个。")}`}</p>
          <Marks item={lead} tasks={tasks} />
          <p className="pick-cost">{api ? lead.model!.cost !== null ? `一份活 ${money(lead.model!.cost)}，读 100 万 token、写 10 万 token 的官网接口价。` : "没查到官网接口价。" : prices.length ? prices.map(item => `${prices.length > 1 ? `${item.name}：` : ""}${item.pricing}`).join("") : "价钱我们还没核过。"}</p>
          <div className="pick-go">{answer.ranked.length > 1 && <Link className="button" href={versus}>{answer.ranked.length > 2 ? "前三名" : "这两家"}摆一起比</Link>}<Link className="button secondary" href={href(lead)}>{api ? "看这个型号" : "看它的价钱和条款"}</Link><CopyLink label="复制这个答案的链接" /></div>
        </section>
        {shown.length > 0 && <section aria-labelledby="pick-rest"><h3 id="pick-rest">往后排</h3><ol className="pick-rest" start={2}>{shown.map((item, index) => <li key={item.id} data-from={fromOrg(item)}><span className="pick-place">{index + 2}</span><div><b><ToolMark name={logo(item)} size={26} /><Link href={href(item)}>{item.name}</Link></b><small>{item.tied ? "和第一分不出高下" : ""}{api && item.model!.cost !== null ? `${item.tied ? "，" : ""}一份活 ${money(item.model!.cost)}` : ""}</small></div><Marks item={item} tasks={tasks} /></li>)}</ol>{others.length > shown.length && <button type="button" className="go" onClick={() => setMore(true)}>再看 {Math.min(13, others.length - shown.length)} 家</button>}</section>}
      </> : <div className="pick-none"><p>{waiting ? "正在取成绩…" : "没有同时满足这些条件、又在这几件事上都有成绩的。去掉一个条件，或者少选一件事。"}</p></div>}
      {blocked.length > 0 && <section aria-labelledby="pick-blocked"><h3 id="pick-blocked">成绩不错，被你的条件挡住的</h3><ul className="pick-blocked">{blocked.map(item => <li key={item.id}><ToolMark name={logo(item)} size={24} /><Link href={href(item)}>{item.name}</Link><span>{item.stops.join("，")}</span></li>)}</ul></section>}
      {partial.length > 0 && <details className="pick-partial" open={answer.ranked.length < 4 || undefined} key={answer.ranked.length < 4 ? "open" : "shut"}><summary>还有 {partial.length} {api ? "款" : "家"}少一件成绩，不进排名</summary><p className="quiet">没上榜不等于做不好，多半是没送去测。别的几件事做得好，也值得试试。</p><ul className="pick-rest">{partial.slice(0, 8).map(item => <li key={item.id} data-from={fromOrg(item)}><span className="pick-place" aria-hidden="true">·</span><div><b><ToolMark name={logo(item)} size={26} /><Link href={href(item)}>{item.name}</Link></b>{api && item.model!.cost !== null && <small>一份活 {money(item.model!.cost)}</small>}</div><Marks item={item} tasks={tasks} /></li>)}</ul></details>}
    </div>
    {lead && !seen && <a className="pick-now" href="#pick-answer" data-from={fromOrg(lead)}><span>先试</span><b>{lead.name}</b><small>为什么是它</small></a>}
  </div>;
}
