"use client";

import Link from "next/link";
import { Chip } from "./block";

export interface Starter { slug: string; short: string; steps: number; }
export interface Quick { slug: string; title: string; output: string; minutes: number; }
/** 空的时候别只说“还没有”：十三件事摊开，挑一件就开始，做到哪一步会自己记在这一页。 */
export function StartHere({ list, again }: { list: Starter[]; again: boolean }) {
  return <section className="start-here" aria-labelledby="start-here-title"><h2 id="start-here-title">{again ? "再挑一件" : "挑一件，现在就做"}</h2><p>先看一份做好的，再换成你自己的事。做到哪一步，会自己记在这一页。</p>
    <ul>{list.map(item => <li key={item.slug} data-scene={item.slug}><Link href={`/?do=${item.slug}`}><Chip scene={item.slug} size={38} /><b>{item.short}</b><span>{item.steps} 步</span></Link></li>)}</ul></section>;
}
