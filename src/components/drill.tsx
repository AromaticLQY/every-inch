"use client";

import { useState } from "react";
import type { PickDrill } from "@/lib/picks";

/** 先选，再看为什么。选错了可以接着选，题号旁边看得到做到哪了。 */
export function Drills({ items }: { items: PickDrill[] }) {
  const [index, setIndex] = useState(0), [tried, setTried] = useState<Record<number, number[]>>({});
  const item = items[index], picks = tried[index] ?? [], last = picks.at(-1), option = last === undefined ? null : item.options[last], solved = (i: number) => (tried[i] ?? []).some(pick => items[i].options[pick].right);
  return <div className="drill">
    <div className="drill-head"><h3>做 {items.length} 道题，看学会没有</h3><div className="drill-dots" role="group" aria-label="题号">{items.map((entry, i) => <button key={entry.question} type="button" aria-label={`第 ${i + 1} 题${solved(i) ? "，做对了" : ""}`} aria-current={i === index ? "step" : undefined} data-done={solved(i) || undefined} onClick={() => setIndex(i)}>{i + 1}</button>)}</div></div>
    <p className="drill-question">{item.question}</p>
    <div className="drill-options">{item.options.map((entry, i) => <button key={entry.text} type="button" aria-pressed={picks.includes(i)} disabled={solved(index) && !picks.includes(i)} className={picks.includes(i) ? entry.right ? "is-right" : "is-wrong" : undefined} onClick={() => setTried({ ...tried, [index]: [...picks.filter(pick => pick !== i), i] })}><span>{entry.text}</span>{picks.includes(i) && <b>{entry.right ? "选对了" : "不是它"}</b>}</button>)}</div>
    <div className="drill-why" aria-live="polite">{option && <p>{option.why}</p>}{solved(index) && (index < items.length - 1 ? <button type="button" className="button" onClick={() => setIndex(index + 1)}>下一题</button> : items.every((_, i) => solved(i)) ? <strong>{items.length} 道都对了，可以动手了。</strong> : <button type="button" className="button secondary" onClick={() => setIndex(items.findIndex((_, i) => !solved(i)))}>回到没做的那题</button>)}</div>
  </div>;
}
