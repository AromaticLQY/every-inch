import Link from "next/link";
import { DataAge } from "@/components/data-age";
import { ArenaBoard } from "@/components/arena-board";
import { TopMoves } from "@/components/changes";
import { ModelTops, type TopList } from "@/components/model-tops";
import { Moment } from "@/components/moment";
import { Opening } from "@/components/opening";
import { ToolMark } from "@/components/tool-mark";
import { extraSheet, LINKS } from "@/lib/all-boards";
import { getCatalog } from "@/lib/content";
import { changes } from "@/lib/history";
import { rank, valueOf, type MetricId, type Model } from "@/lib/metrics";
import { ALL } from "@/lib/models";
import { detailOf, things } from "@/lib/things";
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
const single = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;

export default async function HomePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [query, catalog] = await Promise.all([searchParams, getCatalog()]), all = things(), asked = all.find(item => item.slug === single(query.do)), test = single(query.test) ?? asked?.test.id;
  return <>
    <Opening things={all} detail={asked ? detailOf(asked.slug, catalog.products) : null} />
    <div className="container home">
      <DataAge />
      <section id="board" aria-label="真人盲测的名次"><ArenaBoard matrix remember links={LINKS} extra={extraSheet(test)} first={test} home={single(query.who) === "home"} all={single(query.models) === "all"} /></section>
      <section className="part" id="models" aria-labelledby="models-title"><header><h2 id="models-title">换把尺子，看型号</h2><p>盲测看大家喜不喜欢。会不会做难题、编得多不多、贵不贵，要另外量。</p><Link className="go" href="/models">{ALL.length} 款都在型号库</Link></header><ModelTops lists={tops()} /></section>
      <Moment />
      <div className="home-end">
        <section aria-labelledby="pairs-title"><header><h2 id="pairs-title">常被放在一起比的</h2><Link className="go" href="/versus">自己挑，最多四款</Link></header>
          <ul className="pairs">{PAIRS.map(([names, keys]) => <li key={keys}><Link href={`/versus?t=${keys}`}>{names.map(name => <span key={name}><ToolMark name={name} size={26} /><b>{name}</b></span>)}</Link></li>)}</ul>
        </section>
        <section aria-labelledby="updates-title"><header><h2 id="updates-title">这个月，榜上动了什么</h2><Link className="go" href="/discover">要不要跟着换</Link></header><TopMoves changes={changes()} /></section>
      </div>
    </div>
  </>;
}
