import type { Metadata } from "next";
import Link from "next/link";
import { Chip } from "@/components/block";
import { Relay } from "@/components/relay";
import { PICKS } from "../../../content/picks";

export const metadata: Metadata = { title: "怎么搭配", description: "一件事拆成几步，哪步交给哪个 AI，什么时候一个就够。" };
export default function StacksPage() {
  return <div className="container list-page">
    <header className="page-top" data-tone="ink"><h1>一件事，几个 AI 怎么分工</h1><p className="page-lead">多数时候一个就够。要交给别人看的，再换手：写的和挑错的别用同一个，最后一步留给自己。</p></header>
    <div className="stacks">{PICKS.map(pick => <section key={pick.slug} id={pick.slug} className="stack-row" data-scene={pick.slug} aria-labelledby={`${pick.slug}-title`}>
      <header><Chip scene={pick.slug} size={30} /><h2 id={`${pick.slug}-title`}>{pick.title}</h2><Link className="go" href={`/picks/${pick.slug}#use`}>看每步的提示词</Link></header>
      <p>{pick.enough.text}</p>
      <Relay compact steps={pick.steps.map(({ title, tool }) => ({ title, tool }))} />
    </section>)}</div>
    <section className="part" aria-labelledby="rule-title"><header><h2 id="rule-title">换手之前，先记住三条</h2></header><dl className="facts is-long">
      <div><dt>中间那份东西，存在自己手里</dt><dd>大纲、数字表、原话清单，先复制出来再给下一个。哪一步不满意，换掉那一个就行，不用从头来。</dd></div>
      <div><dt>查错的，只许它挑错</dt><dd>告诉它只列问题，不要重写。一改写，你就分不清哪句是原来的。</dd></div>
      <div><dt>换手会丢东西</dt><dd>格式、脚注、图表最容易丢。换一次，就对着上一份看一遍，数字从头核。</dd></div>
    </dl></section>
  </div>;
}
