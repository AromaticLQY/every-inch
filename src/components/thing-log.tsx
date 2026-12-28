"use client";

import Link from "next/link";
import { Chip } from "./block";
import { dropProgress, useProgress } from "./thing-store";

const day = (at: string) => { const date = new Date(at); return Number.isNaN(date.valueOf()) ? "" : `${date.getMonth() + 1} 月 ${date.getDate()} 日`; };
/** 在首页做过的事，做到哪一步。点一行接着做。 */
export function ThingLog() {
  const list = useProgress();
  if (!list.length) return null;
  return <section className="thing-log" aria-labelledby="thing-log-title"><h2 id="thing-log-title">{list.some(item => !item.done) ? "接着做" : "做完的"}</h2>
    <ul>{list.map(item => <li key={item.slug} data-done={item.done || undefined}><Link href={`/?do=${item.slug}`}><Chip scene={item.slug} size={40} /><b>{item.label}</b><span>{item.done ? "整套做完了，再做一次" : `接下来：${item.title}`}</span><small>{item.done ? item.of : item.step} / {item.of} 步，{day(item.at)}</small></Link><button type="button" onClick={() => dropProgress(item.slug)}>删掉<span className="sr-only">“{item.label}”的进度</span></button></li>)}</ul></section>;
}
