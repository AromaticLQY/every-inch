import Link from "next/link";
import { ModelBoard } from "@/components/model-board";
import { boardFile } from "@/lib/all-boards";
import { dateText } from "@/lib/arena";
import { askOf } from "@/lib/ask";
import { readLook } from "@/lib/look";
import { METRICS } from "@/lib/metrics";
import { ALL, META } from "@/lib/models";
import { DataAge } from "@/components/data-age";
import "@/app/styles/models.css";
import { inSite, queryOf } from "@/lib/mode";

export const metadata = { title: "型号库", description: `${ALL.length} 款大模型放进同一张表：综合考试、真人盲测、冷知识、编造率、价钱、能读多长。想按哪项排就按哪项排。` };
export default async function ModelsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { test } = readLook(askOf(await queryOf(searchParams)), ALL);
  return <div className="container list-page">
    <header className="page-top"><h1>型号库</h1><p className="page-lead">同一个 ChatGPT 里，换个型号，水平和价钱能差十倍。这里把 {ALL.length} 款放进一张表，考试分、真人盲测、编造率、价钱一起看。</p></header>
    <DataAge />
    <ModelBoard models={ALL} first={test === "chat" ? undefined : { test, votes: boardFile(test)!.models }} />
    <section className="part" id="metrics" aria-labelledby="metrics-title"><header><h2 id="metrics-title">这几项各看什么，不能说明什么</h2><p>没有哪个数能单独说明“好”。挑你在乎的两项一起看。</p></header>
      <dl className="metric-list">{METRICS.map(item => <div key={item.id}><dt>{item.label}</dt><dd>{item.asks}。<span>要打的折扣：{item.blind}。</span><a className="ref" href={item.href} target="_blank" rel="noopener noreferrer">{item.source}</a></dd></div>)}</dl>
      <p className="quiet">盲测和规格是 {dateText(META.fetchedAt)}取的，编造率那张表更新到 {dateText(META.madeUpAt)}。只收 2025 年 11 月以后发布、至少在两处查得到的文字型号。同一款开了几个思考档位的，取考得最好的那一档。画图和做视频的不在这里，去<Link className="text-inline" href="/evaluations">盲测榜</Link>看。整张表能<a className="text-inline" href={inSite("/data/models.csv")} download>存成表格</a>。</p></section>
  </div>;
}
