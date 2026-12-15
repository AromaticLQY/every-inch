"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { bouts, hide, lengthNote, lengthOf, matches, matchLine, plain, readTrials, type Bout, type Choice, type Trial, type Vote } from "@/lib/blind";
import { inline } from "@/lib/tools";
import type { BlindAsk } from "../../content/blind";
import { ToolMark } from "./tool-mark";

export type BlindSide = { key: string; name: string; home: boolean; url?: string; /** 在“摆一起比”里叫什么，比不了的不写。 */ compare?: string };
type Entry = { key: string; text: string; /** 图片只在这一页里看，不上传。 */ image?: string };
const STORE = "raspberry:blind:v1", DRAFT = "raspberry:blind:draft", EVENT = "raspberry:blind", MOST = 4;
const subscribe = (update: () => void) => { window.addEventListener(EVENT, update); window.addEventListener("storage", update); return () => { window.removeEventListener(EVENT, update); window.removeEventListener("storage", update); }; };
const stored = () => { try { return localStorage.getItem(STORE) ?? "[]"; } catch { return "[]"; } };
function save(trials: Trial[]) { try { localStorage.setItem(STORE, JSON.stringify(trials)); } catch { /* 存不下就只管这一次 */ } window.dispatchEvent(new Event(EVENT)); }

/** 三步走：贴答案、盖住名字选、揭晓。 */
export function BlindTest({ sides, first, asks, start, fresh = false }: { sides: BlindSide[]; first: string[]; asks: BlindAsk[]; start?: string; /** 带着指定的几款来的，不翻旧草稿。 */ fresh?: boolean }) {
  const opening = asks.find(item => item.id === start) ?? asks[0];
  const [question, setQuestion] = useState(opening.ask), [entries, setEntries] = useState<Entry[]>(first.map(key => ({ key, text: "" })));
  const [queue, setQueue] = useState<Bout[]>([]), [votes, setVotes] = useState<Vote[]>([]), [done, setDone] = useState<Trial | null>(null), [copied, setCopied] = useState(false), [wipe, setWipe] = useState(false);
  const trials = readTrials(useSyncExternalStore(subscribe, stored, () => "[]")), top = useRef<HTMLDivElement>(null);
  const nameOf = (key: string) => sides.find(item => item.key === key)?.name ?? key, textOf = (key: string) => entries.find(item => item.key === key);
  const ready = entries.filter(item => item.text.trim() || item.image), ask = asks.find(item => item.ask === question), step = done ? "reveal" : queue.length ? "pick" : "write", now = queue[votes.length];

  // 去别的网站取答案，手一滑就回不来。草稿存在这个标签页里，关掉就没了。
  useEffect(() => { const kept = (() => { try { return JSON.parse(sessionStorage.getItem(DRAFT) ?? "null") as { question: string; entries: Entry[] } | null; } catch { return null; } })(); if (!kept || !kept.entries?.some(item => item.text) || fresh) return; const timer = setTimeout(() => { setQuestion(kept.question); setEntries(kept.entries.filter(item => sides.some(side => side.key === item.key))); }, 0); return () => clearTimeout(timer); }, [sides, fresh]);
  useEffect(() => { try { sessionStorage.setItem(DRAFT, JSON.stringify({ question, entries: entries.map(({ key, text }) => ({ key, text })) })); } catch { /* 存不下就算了 */ } }, [question, entries]);

  const toTop = () => requestAnimationFrame(() => { top.current?.scrollIntoView({ block: "start" }); top.current?.focus({ preventScroll: true }); });
  const change = (index: number, next: Partial<Entry>) => setEntries(list => list.map((item, at) => at === index ? { ...item, ...next } : item));
  function begin() { setVotes([]); setDone(null); setQueue(bouts(ready.map(item => item.key))); toTop(); }
  function vote(choice: Choice) {
    if (!now) return;
    const list = [...votes, { ...now, choice }];
    setVotes(list);
    if (list.length < queue.length) return toTop();
    const trial: Trial = { id: crypto.randomUUID(), at: new Date().toISOString(), question: question.replace(/\s+/g, " ").trim().slice(0, 40), votes: list, lengths: Object.fromEntries(ready.map(item => [item.key, item.image ? 0 : lengthOf(item.text)])) };
    save([trial, ...trials].slice(0, 200)); setDone(trial); toTop();
  }
  const voting = useRef(vote);
  useEffect(() => { voting.current = vote; });
  useEffect(() => {
    if (step !== "pick") return;
    const keys = (event: KeyboardEvent) => { const choice = ({ ArrowLeft: "a", ArrowRight: "b", ArrowDown: "tie" } as const)[event.key as "ArrowLeft"]; if (choice && !event.ctrlKey && !event.metaKey && !event.altKey) { event.preventDefault(); voting.current(choice); } };
    addEventListener("keydown", keys); return () => removeEventListener("keydown", keys);
  }, [step]);
  function again() { setQueue([]); setVotes([]); setDone(null); setEntries(list => list.map(({ key }) => ({ key, text: "" }))); const pool = asks.filter(item => Boolean(item.image) === Boolean(ask?.image)), next = pool[(pool.indexOf(ask!) + 1) % pool.length]; setQuestion(next.ask); toTop(); }
  async function copy() { try { await navigator.clipboard.writeText(question); setCopied(true); setTimeout(() => setCopied(false), 2200); } catch { setCopied(false); } }
  const add = () => { const next = sides.find(side => side.home && !entries.some(item => item.key === side.key)); if (next) setEntries([...entries, { key: next.key, text: "" }]); };
  const paper = (key: string, label: string) => { const entry = textOf(key)!; return <article className="blind-paper" aria-label={label}><h3>{label}</h3>{entry.image ? <BlindImage src={entry.image} alt={`${label}那张图`} /> : <p>{hide(plain(entry.text), ready.map(item => nameOf(item.key)))}</p>}</article>; };
  const tally = matches(trials), compare = ready.flatMap(item => sides.find(side => side.key === item.key)?.compare ?? []);

  return <div className="blind-test">
    <ol className="blind-steps" aria-label="三步"><li aria-current={step === "write" ? "step" : undefined}>贴答案</li><li aria-current={step === "pick" ? "step" : undefined}>盖住名字选</li><li aria-current={step === "reveal" ? "step" : undefined}>揭晓</li></ol>
    <div ref={top} tabIndex={-1} className="blind-stage">
      {step === "write" && <>
        <section className="blind-ask" aria-labelledby="blind-ask-title"><h2 id="blind-ask-title">问同一句话</h2>
          <div className="blind-chips" role="group" aria-label="现成的题">{asks.map(item => <button key={item.id} type="button" aria-pressed={item.ask === question} onClick={() => setQuestion(item.ask)}>{item.label}</button>)}</div>
          <label className="sr-only" htmlFor="blind-question">要问的话，可以换成你自己的</label><textarea id="blind-question" rows={6} value={question} onChange={event => setQuestion(event.target.value)} maxLength={4000} />
          <p className="blind-do"><button type="button" className="button secondary" onClick={() => void copy()} disabled={!question.trim()}>{copied ? "复制好了" : "复制这句话"}</button><span>最好换成你手上的真事。别放客户资料和密码，你要把它发给好几家。</span></p>
        </section>
        <section aria-labelledby="blind-answers-title"><h2 id="blind-answers-title">把答案贴回来</h2>
          <div className="blind-entries">{entries.map((entry, index) => { const side = sides.find(item => item.key === entry.key)!; return <div key={entry.key} className="blind-entry">
            <div><ToolMark name={side.name} size={30} /><label className="sr-only" htmlFor={`blind-who-${entry.key}`}>第 {index + 1} 款</label><select id={`blind-who-${entry.key}`} value={entry.key} onChange={event => change(index, { key: event.target.value })}>{[true, false].map(home => <optgroup key={String(home)} label={home ? "国内直接能用" : "国外的"}>{sides.filter(item => item.home === home).map(item => <option key={item.key} value={item.key} disabled={item.key !== entry.key && entries.some(other => other.key === item.key)}>{item.name}</option>)}</optgroup>)}</select>{side.url && <a href={side.url} target="_blank" rel="noopener noreferrer">去问它</a>}{entries.length > 2 && <button type="button" className="blind-drop" aria-label={`去掉${inline(side.name)}`.trimEnd()} onClick={() => setEntries(entries.filter(item => item !== entry))}>去掉</button>}</div>
            {entry.image ? <div className="blind-thumb"><BlindImage src={entry.image} alt={`${side.name}的图`} /><button type="button" onClick={() => { URL.revokeObjectURL(entry.image!); change(index, { image: undefined }); }}>换成文字</button></div>
              : ask?.image && !entry.text ? null : <textarea aria-label={`${side.name}的答案`} rows={9} value={entry.text} placeholder="把它的整段回答贴在这里" onChange={event => change(index, { text: event.target.value })} />}
            <label className="blind-file" data-big={(ask?.image && !entry.image && !entry.text) || undefined}>{entry.image ? "换一张图" : ask?.image ? "把它画的图放进来" : "比图的话，选一张图片"}<input type="file" accept="image/*" onChange={event => { const file = event.target.files?.[0]; if (!file) return; if (entry.image) URL.revokeObjectURL(entry.image); change(index, { image: URL.createObjectURL(file), text: "" }); }} /></label>
          </div>; })}</div>
          <p className="blind-do"><button type="button" className="button" disabled={ready.length < 2} onClick={begin}>盖住名字，开始选</button>{entries.length < MOST && <button type="button" className="button secondary" onClick={add}>再加一款</button>}<span role="status">{ready.length < 2 ? `贴够两份就能开始，现在有 ${ready.length} 份。` : `${ready.length} 份答案，要选 ${ready.length * (ready.length - 1) / 2} 次。`}</span></p>
          <p className="quiet">答案只在这个页面里用，不上传，也不保存。</p>
        </section>
      </>}
      {step === "pick" && now && <section aria-labelledby="blind-pick-title">
        <h2 id="blind-pick-title">哪份更好？{queue.length > 1 && <small>第 {votes.length + 1} 次，共 {queue.length} 次</small>}</h2>
        {ask && <p className="blind-look">{ask.look}</p>}
        <div className="blind-papers" key={votes.length}>{paper(now.a, "第一份")}{paper(now.b, "第二份")}</div>
        <div className="blind-vote"><button type="button" onClick={() => vote("a")}><kbd aria-hidden="true">←</kbd>第一份好</button><button type="button" onClick={() => vote("tie")}><kbd aria-hidden="true">↓</kbd>差不多</button><button type="button" onClick={() => vote("b")}>第二份好<kbd aria-hidden="true">→</kbd></button></div>
        <p className="quiet">{textOf(now.a)?.image ? "谁放前面是随机的。" : "谁放前面是随机的，自报家门的名字换成了“某 AI”，加粗和标题也去掉了。"}</p>
      </section>}
      {step === "reveal" && done && <section aria-labelledby="blind-done-title">
        <h2 id="blind-done-title">{revealLine(done, nameOf)}</h2>
        <ul className="blind-names">{ready.map(item => { const wins = done.votes.filter(entry => entry.choice !== "tie" && (entry.choice === "a" ? entry.a : entry.b) === item.key).length; return <li key={item.key}><ToolMark name={nameOf(item.key)} size={40} /><div><b>{nameOf(item.key)}</b><span>选中 {wins} 次{done.lengths[item.key] > 0 && `，写了 ${done.lengths[item.key]} 字`}</span></div></li>; })}</ul>
        {ask?.answer && <p className="blind-answer"><b>对一下：</b>{ask.answer}</p>}
        {lengthNote(done) && <p className="blind-answer">{lengthNote(done)}</p>}
        <p className="blind-do"><button type="button" className="button" onClick={again}>再来一题</button>{compare.length > 1 && <Link className="button secondary" href={`/versus?t=${compare.join(",")}`}>看大家怎么选的</Link>}</p>
      </section>}
    </div>
    {tally.length > 0 && step !== "pick" && <section className="blind-tally" aria-labelledby="blind-tally-title"><header><h2 id="blind-tally-title">你一共比了 {trials.length} 题</h2><p>碰巧选成这样的机会不到一成，我们才说“你更喜欢”。</p></header>
      <ul>{tally.map(match => { const line = matchLine(match, nameOf), total = match.wins + match.losses + match.ties; return <li key={`${match.a}|${match.b}`} data-sure={line.sure || undefined}>
        <div className="tally-who"><span><ToolMark name={nameOf(match.a)} size={24} />{nameOf(match.a)}<b>{match.wins}</b></span><span><b>{match.losses}</b>{nameOf(match.b)}<ToolMark name={nameOf(match.b)} size={24} /></span></div>
        <div className="tally-bar" role="img" aria-label={`${nameOf(match.a)} ${match.wins} 次，差不多 ${match.ties} 次，${nameOf(match.b)} ${match.losses} 次`}><i style={{ width: `${match.wins / total * 100}%` }} /><i style={{ width: `${match.ties / total * 100}%` }} /><i style={{ width: `${match.losses / total * 100}%` }} /></div>
        <p>{line.text}</p></li>; })}</ul>
      <details><summary>看每一题</summary><ol>{trials.slice(0, 30).map(trial => <li key={trial.id}><span>{trial.question}</span><small>{trial.votes.map(entry => entry.choice === "tie" ? `${inline(nameOf(entry.a))}和${inline(nameOf(entry.b))}差不多`.trim() : `选了${inline(nameOf(entry.choice === "a" ? entry.a : entry.b))}`.trimEnd()).join("；")}</small></li>)}</ol></details>
      <p className="blind-do">{wipe ? <><span>清掉以后找不回来。</span><button type="button" className="button secondary" onClick={() => { save([]); setWipe(false); }}>确定清空</button><button type="button" className="go" onClick={() => setWipe(false)}>先留着</button></> : <><span>只存在这个浏览器里，只记了题目开头和你的选择。</span><button type="button" className="go" onClick={() => setWipe(true)}>清空记录</button></>}</p>
    </section>}
  </div>;
}
/** 本机选的图片是临时地址，next/image 处理不了。 */
// eslint-disable-next-line @next/next/no-img-element
const BlindImage = ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />;
function revealLine(trial: Trial, nameOf: (key: string) => string): string {
  const wins = new Map<string, number>();
  for (const vote of trial.votes) if (vote.choice !== "tie") { const key = vote.choice === "a" ? vote.a : vote.b; wins.set(key, (wins.get(key) ?? 0) + 1); }
  const most = Math.max(0, ...wins.values()), best = [...wins].filter(([, count]) => count === most).map(([key]) => nameOf(key));
  if (!best.length) return "这一题，你觉得差不多";
  return best.length === 1 ? `这一题，你选了${inline(best[0]).trimEnd()}` : `这一题，${best.map(inline).join("和").trimStart()}打平`;
}
