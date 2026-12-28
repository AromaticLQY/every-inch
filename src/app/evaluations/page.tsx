import Link from "next/link";
import { extraSheet, LINKS } from "@/lib/all-boards";
import { getCatalog } from "@/lib/content";
import { browseEvaluations, readDiscoveryQuery } from "@/lib/discovery";
import { getEvaluationReport } from "@/server/evaluation";
import { DataAge } from "@/components/data-age";
import { DiscoveryControls, DiscoveryEmpty, DiscoveryPagination } from "@/components/discovery-controls";
import { EvaluationRow } from "@/components/discovery-cards";
import { ArenaBoard } from "@/components/arena-board";
import { DataWall } from "@/components/data-wall";
import { GradeTag } from "@/components/stage";
import { dateText } from "@/lib/arena";
import { isBar } from "@/lib/boards";
import { FILES } from "@/lib/exports";
import { monthOf, shortName } from "@/lib/evidence-label";
import { EVIDENCE_KIND } from "@/lib/picks";
import { BOARDS } from "../../../content/boards";
import { PICKS } from "../../../content/picks";
import "@/components/evaluation.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "测评数据", description: "三十五项真人盲测的全部型号，加上二十多张单篇测评的图。谁测的、哪天测的、有多可信，全部写明。" };
/** 出处按日期倒着排，先露最近的几份，其余收起来。 */
const FEW = 8;
export default async function EvaluationsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [catalog, raw] = await Promise.all([getCatalog(), searchParams]);
  const one = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;
  const query = readDiscoveryQuery(raw, "evaluation"), result = browseEvaluations(catalog, query), browsing = !Object.keys(raw).some(key => !["test", "who", "models"].includes(key));
  // Only the visible page needs evidence summaries. Publication checks still run on every read.
  const reports = await Promise.all(result.items.map(suite => getEvaluationReport(suite.id)));
  const label = (pick: typeof PICKS[number], id: string) => { const item = pick.evidence.find(entry => entry.id === id)!; return { name: shortName(item.name), month: monthOf(item.testedAt), grade: item.grade }; };
  const groups = PICKS.map(pick => ({ slug: pick.slug, title: pick.title, boards: (BOARDS[pick.slug] ?? []).filter(isBar).map(board => ({ board, source: label(pick, board.evidence) })) })).filter(group => group.boards.length);
  const tools = ["豆包", "Kimi", "千问", "DeepSeek", "ChatGPT", "Claude", "Gemini", "WorkBuddy", "WPS AI", "百度文库", "Gamma", "Perplexity"];
  const sources = [...new Map(PICKS.flatMap(pick => pick.evidence).map(item => [item.url, item])).values()].filter(item => item.kind === "external" || item.kind === "study").sort((x, y) => (y.testedAt ?? "").localeCompare(x.testedAt ?? ""));
  const paper = (item: typeof sources[number]) => <li key={item.url}><p className="bib-kind">{item.grade ? <GradeTag grade={item.grade} /> : EVIDENCE_KIND[item.kind]}<br />{item.testedAt ?? "没写日期"}</p><div><h3><a href={item.url} target="_blank" rel="noopener noreferrer">{item.name}</a></h3><p>{item.how}。</p><p>打个折听：{item.limit}。</p></div></li>;
  return <div className="container list-page">
    <header className="page-top" data-tone="tape"><h1>{browsing ? "测评数据，全摊开" : "找一套题"}</h1><p className="page-lead">{browsing ? "上面是真人盲测，看谁底子好。下面是单篇测评，题目更贴近具体的事，可信程度各不相同。" : "我们还没拿任何一款产品完整考过。没考过就不打分，也不排名。"}{browsing && <a className="text-inline" href="#files">整份下载</a>}</p></header>
    <DataAge />
    {browsing && <ArenaBoard all remember links={LINKS} extra={extraSheet(one(raw.test))} first={one(raw.test)} home={one(raw.who) === "home"} />}
    {browsing && <section className="part" aria-labelledby="small-title"><header><h2 id="small-title">单篇测评</h2><p>题目和打分的人都不一样，别跨图比大小。<Link className="text-inline" href="/method#grades">个人、机构、公开，差在哪</Link></p></header><DataWall groups={groups} tools={tools} /></section>}
    {browsing && <section className="part" id="sources" aria-labelledby="sources-title"><header><h2 id="sources-title">这些测评，各自要打什么折扣</h2></header><ol className="bibliography">{sources.slice(0, FEW).map(paper)}</ol>{sources.length > FEW && <details className="more-papers"><summary>再看 {sources.length - FEW} 份</summary><ol className="bibliography" start={FEW + 1}>{sources.slice(FEW).map(paper)}</ol></details>}</section>}
    {browsing && <section className="part" id="files" aria-labelledby="files-title"><header><h2 id="files-title">整份拿走</h2><p>表格用 Excel 或 WPS 直接打开。转发、引用都行，记得把出处一起带上。</p></header><ul className="files">{FILES.map(file => <li key={file.name}><a href={`/data/${file.name}`} download><b>{file.title}</b><span>{file.name.endsWith("json") ? "JSON" : "CSV"}，{file.rows.toLocaleString("en-US")} 行</span></a><p>{file.what}。</p><small>{dateText(file.date)}取的。{file.credit}</small></li>)}</ul></section>}
    <section className="part" id="own" aria-labelledby="own-title"><header><h2 id="own-title">{browsing ? "我们自己出的题" : "找到的题"}</h2>{browsing && <p>每套题都带材料、标准答案和评分办法。我们还没拿任何一款产品完整考过，所以这里没有我们的排名。</p>}<Link className="go" href="/evaluations/csv-clean">看一套题怎么评分</Link></header><div>
    <DiscoveryControls path="/evaluations" query={query} label="找一套题" placeholder="会议、去重、ChatGPT…" selectors={[
      { key: "scenario", label: "场景", emptyLabel: "全部场景", options: catalog.scenarios.map(item => ({ value: item.id, label: item.title, aliases: [item.slug] })) },
      { key: "task", label: "任务", emptyLabel: "全部任务", options: catalog.tasks.map(item => ({ value: item.id, label: item.title, aliases: [item.slug] })) },
    ]} />
    {result.invalidPage && <p className="notice" role="status">页码不对，先给你看第一页。</p>}
    {result.items.length ? <ul className="rows">{result.items.map((suite, index) => <EvaluationRow key={suite.id} suite={suite} report={reports[index]} catalog={catalog} />)}</ul> : <DiscoveryEmpty path="/evaluations" query={query} result={result} noun="考题" fallback={{ href: query.task ? `/methods?task=${encodeURIComponent(query.task)}` : "/methods", label: "看已有方法" }} />}
    <DiscoveryPagination path="/evaluations" query={query} result={result} />
    </div></section>
  </div>;
}
