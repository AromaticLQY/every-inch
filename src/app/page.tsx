import Link from "next/link";
import { DataAge } from "@/components/data-age";
import { ArenaBoard } from "@/components/arena-board";
import { TopMoves } from "@/components/changes";
import { Explorer } from "@/components/explorer";
import { ModelTops, type TopList } from "@/components/model-tops";
import { Moment } from "@/components/moment";
import { ToolMark } from "@/components/tool-mark";
import { extraSheet, LINKS } from "@/lib/all-boards";
import { getCatalog } from "@/lib/content";
import { changes } from "@/lib/history";
import { rank, valueOf, type MetricId, type Model } from "@/lib/metrics";
import { ALL } from "@/lib/models";
import { toScene } from "@/lib/scenes";
import { PICKS } from "../../content/picks";
import "./styles/learn.css";

export const dynamic = "force-dynamic";
const PAIRS: [string[], string][] = [[["Kimi", "千问", "豆包", "DeepSeek"], "kimi,qianwen,doubao,deepseek"], [["ChatGPT", "Claude", "Gemini"], "chatgpt,claude,gemini"], [["千问", "ChatGPT"], "qianwen,chatgpt"], [["豆包", "元宝", "文心一言"], "doubao,yuanbao,baidu"], [["即梦", "可灵"], "doubao,kling"]];
const STRONG = 155;
/** 三把尺子各取前八。 */
function tops(): TopList[] {
  const top = (id: MetricId, pool: Model[]) => { const rows = (list: Model[]) => rank(list.filter(item => valueOf(item, id) !== null), id).slice(0, 8).map(item => ({ slug: item.slug, name: item.name, product: item.product, home: item.home, value: valueOf(item, id)!, ...(id === "eci" ? { low: item.eci![1], high: item.eci![2] } : {}) })); return { all: rows(pool), home: rows(pool.filter(item => item.home)) }; };
  return [
    { id: "exam", title: "考得最好的", note: "几十套公开考试合成一个分。横线是误差", more: "sort=eci", kind: "dot", unit: "", rows: top("eci", ALL) },
    { id: "honest", title: "编得最少的", note: "照着文章写摘要，多少份里有原文没说过的话", more: "x=cost&y=madeUp&sort=madeUp", kind: "bar", unit: "%", rows: top("madeUp", ALL) },
    { id: "cheap", title: "够强里最便宜的", note: `综合考试 ${STRONG} 分以上，一份活的接口价`, more: "sort=cost", kind: "bar", unit: "$", rows: top("cost", ALL.filter(item => (item.eci?.[0] ?? 0) >= STRONG)) },
  ];
}
/** 首页只放最常见的几件，其余在 /picks。地址里点名的那件也带上。 */
const COMMON = ["deck", "copy", "table", "research", "code", "poster"];
const single = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;

export default async function HomePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [query, catalog] = await Promise.all([searchParams, getCatalog()]);
  return <div className="container home">
    <header className="home-top"><h1>这件事，用哪个 AI？</h1><p className="page-lead">同一道题，两份匿名答案，真人挑更好的那份。挑上几千次，就知道谁更行。<Link href="/method">分数怎么来的</Link></p><p className="home-go"><Link className="button" href="/choose">不想看榜，帮我挑</Link></p></header>
    {/* 电脑上左边目录里一直有这些事，手机上目录收起来了，所以放在最前面。 */}
    <nav className="home-scenes" aria-label="从要做的事开始"><Link href="/picks">全部 {PICKS.length} 件事</Link>{PICKS.map(item => <Link key={item.slug} href={`/picks/${item.slug}`} data-scene={item.slug}><i aria-hidden="true" />{item.short}</Link>)}</nav>
    <DataAge />
    <ArenaBoard matrix remember links={LINKS} extra={extraSheet(single(query.test))} first={single(query.test)} home={single(query.who) === "home"} all={single(query.models) === "all"} />
    <section className="part" id="models" aria-labelledby="models-title"><header><h2 id="models-title">换把尺子，看型号</h2><p>盲测看大家喜不喜欢。会不会做难题、编得多不多、贵不贵，要另外量。</p><Link className="go" href="/models">{ALL.length} 款都在型号库</Link></header><ModelTops lists={tops()} /></section>
    <section className="part by-task" id="tasks" aria-labelledby="tasks-title"><header><h2 id="tasks-title">从你要做的事开始选</h2><p>榜单看的是整体水平。落到一件具体的事，还要看你的情况：赶不赶、能不能外传、给谁看。</p><Link className="go" href="/picks">全部 {PICKS.length} 件事</Link></header>
    <Explorer home scenes={PICKS.filter(pick => COMMON.includes(pick.slug) || pick.slug === single(query.do)).map(pick => toScene(pick, catalog.products, true))} first={single(query.do)} asked={single(query.for)} /></section>
    <Moment />
    <div className="home-end">
      <section aria-labelledby="pairs-title"><header><h2 id="pairs-title">常被放在一起比的</h2><Link className="go" href="/versus">自己挑，最多四款</Link></header>
        <ul className="pairs">{PAIRS.map(([names, keys]) => <li key={keys}><Link href={`/versus?t=${keys}`}>{names.map(name => <span key={name}><ToolMark name={name} size={26} /><b>{name}</b></span>)}</Link></li>)}</ul>
      </section>
      <section aria-labelledby="updates-title"><header><h2 id="updates-title">这个月，榜上动了什么</h2><Link className="go" href="/discover">要不要跟着换</Link></header><TopMoves changes={changes()} /></section>
    </div>
  </div>;
}
