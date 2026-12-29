"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Chip } from "./block";
import { useEarly } from "./early";
import { FillPrompt } from "./fill-prompt";
import { dropProgress, saveProgress, useProgress } from "./thing-store";
import { calendar, WHEN, type When } from "@/lib/later";
import type { Thing, ThingDetail } from "@/lib/things";
import { inline } from "@/lib/tools";
import { glue } from "@/lib/words";
import { inSite } from "@/lib/mode";
import { useAddress } from "./address";

function save(name: string, text: string, type: string) { const url = URL.createObjectURL(new Blob([text], { type })), link = document.createElement("a"); link.href = url; link.download = name; link.click(); setTimeout(() => URL.revokeObjectURL(url), 4000); }

/** 选完当场就做。先按你的情况换答案，再一步一步带着做：填空、复制、去做、回来说一声成没成。 */
export function DoIt({ thing, detail, onGo }: { thing: Thing; detail: ThingDetail; onGo: (slug: string) => void }) {
  const wanted = useAddress().get("for"), record = useProgress().find(item => item.slug === thing.slug);
  const start = detail.cases.find(item => item.id === wanted)?.id ?? detail.first;
  const [chosen, setChosen] = useState<string | null>(null), id = chosen ?? (wanted ? start : detail.cases.find(item => item.id === record?.case)?.id ?? start), now = detail.cases.find(item => item.id === id)!;
  // 和上半屏说的不是同一款，补一句为什么。理由里已经拿两款比过的不补：那多半是打平，说“换一款”就重了。
  const turned = now.pick && ![thing.home, thing.away].some(side => now.pick!.startsWith(side.product)) && !now.because.includes(thing.home.product);
  const [walked, setWalked] = useState<number | null>(null), at = walked ?? (record && !record.done ? Math.min(record.step, detail.steps.length) : 0), step = detail.steps[at], tried = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false), [stuck, setStuck] = useState(false), [later, setLater] = useState(false);
  const all = detail.steps.length, over = at >= all;
  const keep = (next: number) => saveProgress({ slug: thing.slug, label: thing.label, case: id, say: now.say, step: Math.min(next, all - 1), of: all, title: detail.steps[Math.min(next, all - 1)].title, done: next >= all });
  function choose(next: string) { setChosen(next); const query = new URLSearchParams(window.location.search); query.set("for", next); window.history.replaceState(null, "", inSite(`/?${query}`)); }
  function walk(next: number) { setWalked(next); setCopied(false); setStuck(false); setLater(false); keep(next); requestAnimationFrame(() => tried.current?.focus({ preventScroll: false })); }
  const select = useEarly<HTMLSelectElement>(field => { if (field.value && field.value !== id) choose(field.value); });
  // 选了哪款，复制完就去哪款。选的那款不能聊天（只画图的那种），定主意的步骤交给国内最靠前的。
  const mine = /选出来|这一款/.test(step?.tool ?? ""), spare = Object.keys(detail.open).filter(name => name !== now.pick), target = now.pick && detail.open[now.pick] && (mine || detail.chat.includes(now.pick)) ? now.pick : detail.open[thing.home.product] ? thing.home.product : spare[0], swap = now.swap && now.swap !== target ? now.swap : spare.find(name => name !== target);
  const who = !step ? "" : mine ? `交给${glue("", now.pick ?? thing.home.product)}` : /换/.test(step.tool) && swap ? `换一个，交给${glue("", swap)}` : step.tool, go = /换/.test(step?.tool ?? "") && swap ? swap : target;
  const remind = (when: When) => { save(`接着${thing.label}.ics`, calendar({ title: over ? `再做一次：${thing.label}` : `接着${thing.label}：${step.title}`, note: over ? "上次整套做下来过，这次应该更快。" : `停在第 ${at + 1} 步，提示词都在那一页。`, url: `${window.location.origin}${inSite("/")}?do=${thing.slug}`, when, now: new Date() }), "text/calendar;charset=utf-8"); keep(at); };
  const Later = <div className="later"><p>{over ? "下次用得上是什么时候？存进日历，到点打开就能接着用。" : "剩下的什么时候做？定个时间，存进日历。"}</p><div>{WHEN.map(item => <button key={item.id} type="button" className="button secondary" onClick={() => remind(item.id)}>{item.label}</button>)}</div></div>;

  return <div className="do-it" data-scene={thing.slug}>
    <section className="case" aria-labelledby="case-title">
      <div className="case-list"><h2 id="case-title">{detail.ask}</h2>
        <label className="cases-select"><span className="sr-only">{detail.ask}</span><select ref={select} value={id} onChange={event => choose(event.target.value)}>{detail.cases.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
        <ul>{detail.cases.map(item => <li key={item.id}><button type="button" aria-pressed={item.id === id} onClick={() => choose(item.id)}>{item.label}</button></li>)}</ul></div>
      <div className="case-say" aria-live="polite" key={id}>{turned && <p className="case-turn">{glue("只看底子，最靠前的是", thing.home.product)}。你这种情况，先换一款。</p>}<p className="case-name" data-long={now.pick ? undefined : ""}>{now.pick ? <>用{inline(now.say).trimEnd()}</> : now.say}</p><p className="case-why">{now.because}</p>{now.local && <p className="case-local">还有一条路：把 AI 装在自己电脑上，材料整份给它也不出门。<Link href="/local">看你的电脑能跑哪款</Link></p>}<dl><div><dt>这时候别这么选</dt><dd>{now.unless}</dd></div>{now.blind && <div><dt>放到盲测里看</dt><dd>{now.blind}</dd></div>}<div><dt>凭什么这么说</dt><dd>{now.proof}</dd></div>{detail.steady && <div><dt>要不要跟着榜单换</dt><dd>{detail.steady}<Link href={`/picks/${thing.slug}#steady`}>看谁最稳</Link></dd></div>}</dl></div>
    </section>
    <section className="try" aria-labelledby="try-title" ref={tried} tabIndex={-1}>
      <ol className="try-steps" aria-label="一共几步">{detail.steps.map((item, index) => <li key={item.title}><button type="button" aria-current={index === at ? "step" : undefined} data-past={index < at || undefined} onClick={() => walk(index)}><span className="sr-only">第 {index + 1} 步：</span>{item.title}</button></li>)}</ol>
      {over ? <div className="try-end"><h2 id="try-title">做完了，整套走通了一遍</h2><p>下次再{thing.label}，从这里开始就行。换个更难的，或者把整套提示词带走。</p>
        <div className="try-go"><button type="button" className="button" onClick={() => save(`${thing.label}的整套提示词.txt`, detail.steps.flatMap((item, index) => item.prompt ? [`【第 ${index + 1} 步：${item.title}】\n\n${item.prompt}`] : []).join("\n\n\n"), "text/plain;charset=utf-8")}>整套提示词存下来</button>{detail.next.map(item => <button key={item.slug} type="button" className="button secondary" onClick={() => { onGo(item.slug); scrollTo({ top: 0 }); }}><Chip scene={item.slug} size={15} />接着{item.label}</button>)}<Link className="go" href={`/picks/${thing.slug}#earn`}>拿它接活</Link></div>{Later}
        <button type="button" className="text-link" onClick={() => { dropProgress(thing.slug); setWalked(0); }}>从头再做一次</button></div>
      : <div className="try-now"><div className="try-head"><h2 id="try-title">{step.title}</h2><p>{who}</p>{at === 0 && detail.swap && <div className="try-swap"><p>别只写<del>{detail.swap.bad}</del></p><p>写成这样<ins>{detail.swap.good}</ins></p></div>}</div>
        <div className="try-body">{step.prompt ? <FillPrompt key={at} text={step.prompt} onCopy={() => { setCopied(true); keep(at); }}>{go && detail.open[go] && <a className="button secondary" href={detail.open[go]} target="_blank" rel="noopener noreferrer">去{inline(go)}贴上</a>}</FillPrompt> : <p className="try-hand">这一步不用提示词，自己来。</p>}
          <div className="try-check" data-ask={copied || !step.prompt || undefined}><p><b>做完看一眼</b>{step.check}</p><div><button type="button" className="button" onClick={() => walk(at + 1)}>{at === all - 1 ? "做成了" : "做成了，下一步"}</button><button type="button" className="button secondary" aria-expanded={stuck} onClick={() => setStuck(!stuck)}>没做好</button><button type="button" className="text-link" aria-expanded={later} onClick={() => setLater(!later)}>先到这儿</button></div></div>
          {stuck && <div className="try-stuck" role="status"><h3>对一下是哪一种</h3><dl>{detail.rescues.map(item => <div key={item.problem}><dt>{item.problem}</dt><dd>{item.fix}</dd></div>)}</dl>{swap && <p>都不是，就把同一条发给<a href={detail.open[swap]} target="_blank" rel="noopener noreferrer">{inline(swap)}</a>再要一份，两份对着看。</p>}</div>}
          {later && Later}</div></div>}
    </section>
    <p className="container do-more"><Link className="go" href={`/picks/${thing.slug}?for=${id}`}>看“{thing.label}”的全部：盲测、单篇测评、哪里会做砸、怎么接活</Link></p>
  </div>;
}
