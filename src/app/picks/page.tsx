import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { ToolMark } from "@/components/tool-mark";
import { sheetsFor } from "@/lib/cross-check";
import { shareCard } from "@/lib/site";
import { PICK_GROUPS, PICKS } from "../../../content/picks";
import "@/app/styles/picks.css";

export const metadata: Metadata = { title: "按事情选", description: "十几件常做的事，各分几种情况：用哪个 AI、凭什么、怎么做。每条都写着谁测的、哪天测的。", openGraph: shareCard() };
const SHOWN = 3;
export default function PicksPage() {
  const cases = PICKS.reduce((sum, item) => sum + item.conditions.length, 0);
  return <div className="container list-page">
    <header className="page-top"><h1>你要做的是哪件事？</h1><p className="page-lead">{PICKS.length} 件常做的事，分成 {cases} 种情况。同一件事，情况不同，答案就不同。</p>
    <nav className="words" aria-label="直接跳到">{PICK_GROUPS.map(group => <a key={group.title} href={`#${group.slugs[0]}`}>{group.title}</a>)}</nav></header>
    {PICK_GROUPS.map(group => <section key={group.title} id={group.slugs[0]} className="part picks-part" aria-labelledby={`${group.slugs[0]}-title`}><header><h2 id={`${group.slugs[0]}-title`}>{group.title}</h2></header>
      <ul className="picks">{group.slugs.map(slug => {
        const pick = PICKS.find(item => item.slug === slug)!, picked = pick.conditions.filter(item => item.pick && item.pick !== "手上的聊天 AI"), top = picked.slice(0, SHOWN), tests = sheetsFor(slug).length, papers = pick.evidence.filter(item => item.kind === "external" || item.kind === "study").length;
        return <li key={slug} data-scene={slug}>
          <div className="picks-name"><h3><Link href={`/picks/${slug}`}><ViewTransition name={`thing-${slug}`} share="fly" default="none"><span>{pick.title}</span></ViewTransition></Link></h3><p>{pick.lead}</p></div>
          <ul>{top.map(item => <li key={item.id}><Link href={`/picks/${slug}?for=${item.id}`}><span>{item.label}</span><ToolMark name={item.pick!} size={22} /><b>{item.pick}</b></Link></li>)}</ul>
          <p className="picks-foot"><Link href={`/picks/${slug}`}>看全部 {pick.conditions.length} 种情况<span className="sr-only">：{pick.title}</span></Link><span>{tests} 项盲测，{papers} 份测评和研究</span></p>
        </li>;
      })}</ul></section>)}
  </div>;
}
