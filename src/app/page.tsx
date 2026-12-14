import Link from "next/link";
import { getCatalog } from "@/lib/content";
import { UpdateRows } from "@/components/cards";
import { ArenaBoard } from "@/components/arena-board";
import { Explorer } from "@/components/explorer";
import { Moment } from "@/components/moment";
import { ToolMark } from "@/components/tool-mark";
import { toScene } from "@/lib/scenes";
import { PICKS } from "../../content/picks";

export const dynamic = "force-dynamic";
const PAIRS: [string[], string][] = [[["Kimi", "千问", "豆包", "DeepSeek"], "kimi,qianwen,doubao,deepseek"], [["ChatGPT", "Claude", "Gemini"], "chatgpt,claude,gemini"], [["千问", "ChatGPT"], "qianwen,chatgpt"], [["豆包", "元宝", "文心一言"], "doubao,yuanbao,baidu"], [["即梦", "可灵"], "doubao,kling"]];
const single = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;

export default async function HomePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [catalog, query] = await Promise.all([getCatalog(), searchParams]);
  const updates = catalog.updates.filter(item => item.status === "published").sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 3);
  return <div className="container home">
    <header className="home-top"><h1>这件事，用哪个 AI？</h1><p className="page-lead">同一道题，两份匿名答案，真人挑更好的那份。挑上几千次，就知道谁更行。<Link href="/method">分数怎么来的</Link></p></header>
    <ArenaBoard matrix remember first={single(query.test)} home={single(query.who) === "home"} all={single(query.models) === "all"} />
    <section className="part by-task" id="tasks" aria-labelledby="tasks-title"><header><h2 id="tasks-title">从你要做的事开始选</h2><p>榜单看的是整体水平。落到一件具体的事，还要看你的情况：赶不赶、能不能外传、给谁看。</p></header>
    <Explorer home scenes={PICKS.map(pick => toScene(pick, true))} first={single(query.do)} asked={single(query.for)} /></section>
    <Moment />
    <div className="home-end">
      <section aria-labelledby="pairs-title"><header><h2 id="pairs-title">常被放在一起比的</h2><Link className="go" href="/versus">自己挑，最多四款</Link></header>
        <ul className="pairs">{PAIRS.map(([names, keys]) => <li key={keys}><Link href={`/versus?t=${keys}`}>{names.map(name => <span key={name}><ToolMark name={name} size={26} /><b>{name}</b></span>)}</Link></li>)}</ul>
      </section>
      {updates.length > 0 && <section aria-labelledby="updates-title"><header><h2 id="updates-title">最近变了什么</h2><Link className="go" href="/discover">看全部</Link></header><UpdateRows updates={updates} catalog={catalog} /></section>}
    </div>
  </div>;
}
