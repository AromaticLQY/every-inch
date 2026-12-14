import Link from "next/link";
import { getCatalog } from "@/lib/content";
import { UpdateRows } from "@/components/cards";
import { Explorer } from "@/components/explorer";
import { Moment } from "@/components/moment";
import { ToolMark } from "@/components/tool-mark";
import { toScene } from "@/lib/scenes";
import { BOARDS } from "../../content/boards";
import { PICKS } from "../../content/picks";
import { duels } from "@/lib/boards";

export const dynamic = "force-dynamic";
const PAIRS: [string, string, string, string][] = [["doubao", "豆包", "kimi", "Kimi"], ["qianwen", "千问", "deepseek", "DeepSeek"], ["chatgpt", "ChatGPT", "claude", "Claude"], ["kimi", "Kimi", "qianwen", "千问"], ["chatgpt", "ChatGPT", "gemini", "Gemini"]];
const single = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;

export default async function HomePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [catalog, query] = await Promise.all([getCatalog(), searchParams]);
  const updates = catalog.updates.filter(item => item.status === "published").sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 3);
  return <div className="container home">
    <header className="home-top"><h1>这件事，用哪个 AI？</h1><p>挑一件事，再说说你的情况。每个分数都写着谁测的、哪天测的。</p></header>
    <Explorer home scenes={PICKS.map(pick => toScene(pick, true))} first={single(query.do)} asked={single(query.for)} />
    <Moment />
    <div className="home-end">
      <section aria-labelledby="pairs-title"><header><h2 id="pairs-title">常被放在一起比的</h2><Link className="go" href="/versus">自己挑两个</Link></header>
        <ul className="pairs">{PAIRS.map(([a, first, b, second]) => <li key={a + b}><Link href={`/versus?a=${a}&b=${b}`}><ToolMark name={first} size={30} /><b>{first}</b><span>对</span><ToolMark name={second} size={30} /><b>{second}</b><em>{duels(PICKS, BOARDS, a, b).length} 项有分</em></Link></li>)}</ul>
      </section>
      {updates.length > 0 && <section aria-labelledby="updates-title"><header><h2 id="updates-title">最近变了什么</h2><Link className="go" href="/discover">看全部</Link></header><UpdateRows updates={updates} catalog={catalog} /></section>}
    </div>
  </div>;
}
