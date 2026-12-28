"use client";

import { ChevronDown, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { Fragment, useState, useTransition, type CSSProperties, type ReactNode } from "react";
import { hang, headline, tally, type Strip, type StripKind } from "@/lib/strip";
import { glue } from "@/lib/words";
import { useEarly } from "./early";
import { ToolMark } from "./tool-mark";

export type Choice = { key: string; name: string; home: boolean; /** 在几项盲测里有分。 */ tests: number };
const NONE: Record<StripKind, string> = { text: "没有成绩", media: "没有成绩", exam: "没有成绩", price: "没查到官方报价" };
const MOST = 4, WIDE = 640, SLIM = 336;

/** 一把尺子，几家挂在同一条线上。点开看型号、误差和名次。 */
export function StripRow({ strip, absent = [] }: { strip: Strip; /** 这一组一项都没上榜的，标题里说过一次，行里就不再说。 */ absent?: string[] }) {
  const missing = strip.missing.filter(name => !absent.includes(name)), wide = hang(strip.marks, WIDE), slim = hang(strip.marks, SLIM);
  return <details className="beam-row"><summary>
    <h3>{strip.label}<small>{strip.asks}</small></h3>
    <div className="beam-line" role="img" aria-label={`${strip.label}：${strip.marks.map(mark => `${mark.name} ${mark.value}`).join("，")}`} style={{ "--deep": wide.deep, "--deep-slim": slim.deep } as CSSProperties}>
      <svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">{strip.zone && <rect x={strip.zone[0]} width={Math.max(.6, strip.zone[1] - strip.zone[0])} y="0" height="10" />}<path vectorEffect="non-scaling-stroke" d={strip.others.map(at => `M${at} 0V10`).join("")} /></svg>
      <ul aria-hidden="true">{strip.marks.map((mark, index) => <li key={mark.side} data-from={mark.home ? "home" : "away"} data-best={mark.best || undefined} style={{ "--at": `${mark.at}%`, "--from": `${mark.from}%`, "--to": `${mark.to}%`, "--half": `${wide.halves[index]}px`, "--lane": wide.lanes[index], "--lane-slim": slim.lanes[index] } as CSSProperties}><i /><u /><b>{mark.name} <em>{mark.value}</em></b></li>)}</ul>
    </div>
    <p>{strip.say}{strip.more && <small>{strip.more}</small>}{missing.length > 0 && <small>{glue(missing.join("、"), NONE[strip.kind])}</small>}</p>
    <ChevronDown size={20} aria-hidden="true" />
  </summary>
    <div className="beam-more"><p>{strip.asks}</p><dl>{strip.marks.map(mark => <div key={mark.side}><dt><ToolMark name={mark.name} size={24} />{mark.name}</dt><dd><b>{mark.value}</b>{mark.error && <span> {mark.error}</span>}<span>{mark.model}</span><span>{mark.place}</span></dd></div>)}</dl><a className="go" href={strip.href}>{strip.kind === "exam" || strip.kind === "price" ? "放在全部型号里看" : "看这项的完整排名"}</a></div>
  </details>;
}

/** 上面几块颜色是选中的几家，点名字就换。下面是你常做的事，挑了哪几件，结论就只按那几件算。 */
export function VersusBoard({ choices, keys, strips, start, children }: { choices: Choice[]; keys: string[]; strips: Strip[]; start: string[]; children?: ReactNode }) {
  const router = useRouter(), [pending, begin] = useTransition(), [jobs, setJobs] = useState(start);
  const names = Object.fromEntries(choices.map(item => [item.key, item.name])), votes = strips.filter(item => item.kind === "text" || item.kind === "media"), met = votes.filter(item => item.marks.length > 1);
  // 只有一家上榜的比不起来，收成一句话；要是一项都碰不上，就照原样摆出来。
  const tests = met.length ? met : votes, lonely = met.length ? votes.filter(item => item.marks.length < 2) : [], chosen = jobs.filter(id => tests.some(item => item.id === id));
  const shown = chosen.length ? tests.filter(item => chosen.includes(item.id)) : strips.filter(item => !lonely.includes(item)), sum = tally(keys, chosen.length ? shown : tests);
  const address = (sides: string[], picked: string[]) => `/versus?t=${sides.join(",")}${picked.length ? `&do=${picked.join(",")}` : ""}`;
  const go = (next: string[]) => begin(() => router.replace(address(next, jobs), { scroll: false }));
  const pick = (next: string[]) => { setJobs(next); window.history.replaceState(null, "", address(keys, next)); };
  const area = useEarly<HTMLDivElement>(box => {
    const sides = [...new Set([...box.querySelectorAll("select")].map(field => field.value).filter(Boolean))]; if (sides.length > 1 && sides.join() !== keys.join()) return go(sides);
    const ticked = [...box.querySelectorAll<HTMLInputElement>("input[name=do]:checked")].map(field => field.value); if (ticked.join() !== chosen.join()) pick(ticked);
  });
  const groups: [string, Choice[]][] = [["国内直接能用", choices.filter(item => item.home && item.tests)], ["国外的", choices.filter(item => !item.home && item.tests)], ["没上盲测榜，只有基本资料", choices.filter(item => !item.tests)]];
  const options = (value?: string) => groups.map(([label, list]) => list.length > 0 && <optgroup key={label} label={label}>{list.map(item => <option key={item.key} value={item.key} disabled={item.key !== value && keys.includes(item.key)}>{item.name}</option>)}</optgroup>);
  const parts: [StripKind, string][] = [["text", "文字类的活"], ["media", "图和视频"], ["exam", "考试，各派最好的型号"], ["price", "价钱"]];
  return <div className="versus" ref={area} aria-busy={pending}>
    <div className="versus-pick">
      {keys.map((key, index) => { const side = choices.find(item => item.key === key)!, won = sum.sides[index], all = won.alone + won.tied; return <div className="versus-side" key={key} data-from={side.home ? "home" : "away"} style={{ "--grow": 1 + won.alone * .35 + won.tied * .12 } as CSSProperties}>
        <label><span className="sr-only">第 {index + 1} 款</span><select value={key} onChange={event => go(keys.map((item, at) => at === index ? event.target.value : item))}>{options(key)}</select><ChevronDown size={22} aria-hidden="true" /></label>
        {sum.shared > 0 && <p><b>{all}</b><span>项最好{won.tied > 0 && <small>{won.tied === all ? all === 1 ? "和别家并列" : "都和别家并列" : `其中 ${won.tied} 项并列`}</small>}</span></p>}
        {keys.length > 2 && <button type="button" className="icon-button" aria-label={`不比${side.name}了`} onClick={() => go(keys.filter(item => item !== key))}><X size={20} aria-hidden="true" /></button>}
      </div>; })}
      {keys.length < MOST && <div className="versus-side is-empty"><label><span className="sr-only">再加一款</span><select value="" onChange={event => go([...keys, event.target.value])}><option value="">再加一款</option>{options()}</select><ChevronDown size={22} aria-hidden="true" /></label></div>}
    </div>
    {children}
    <h2 className="versus-say" aria-live="polite">{headline(keys, names, chosen.length ? shown : tests, chosen.length > 0)}</h2>
    {tests.length > 1 && <fieldset className="versus-jobs"><legend>你主要拿它做什么？</legend><div>{tests.map(item => <label key={item.id}><input type="checkbox" name="do" value={item.id} checked={chosen.includes(item.id)} onChange={event => pick(event.target.checked ? [...chosen, item.id] : chosen.filter(id => id !== item.id))} />{item.label}</label>)}{chosen.length > 0 && <button type="button" className="go" onClick={() => pick([])}>全都看</button>}</div></fieldset>}
    {parts.map(([kind, title]) => { const list = shown.filter(item => item.kind === kind); const absent = keys.map(key => names[key]).filter(name => list.every(item => item.missing.includes(name))); return list.length > 0 && <section key={kind} className="beam" aria-label={title}><header><p>{title}{absent.length > 0 && <small>{glue(absent.join("、"), NONE[kind])}</small>}</p><p aria-hidden="true"><span>{kind === "price" ? "贵" : "差"}</span><span>{kind === "price" ? "便宜" : "好"}</span></p></header>{list.map(item => <StripRow key={item.id} strip={item} absent={absent} />)}</section>; })}
    {!chosen.length && lonely.length > 0 && <p className="beam-lonely">只有一家上榜，比不了：{lonely.map((item, index) => <Fragment key={item.id}>{index > 0 && <>、<wbr /></>}<span>{item.label}（{item.marks[0].name}）</span></Fragment>)}</p>}
    {tests.length > 0 && <p className="arena-source is-plain">黄的那一段，落进去就和最好的分不出高下；灰线是榜上别的公司。{sum.shared > 0 && `${sum.shared} 项盲测里至少有两家上榜。`}赢的项数多，不等于更适合你，先看你要做的那一行。</p>}
  </div>;
}
