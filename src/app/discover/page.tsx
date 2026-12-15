import { getCatalog } from "@/lib/content";
import { browseUpdates, readDiscoveryQuery } from "@/lib/discovery";
import { getPublicFreshness } from "@/server/source-freshness";
import { FreshnessStatus } from "@/components/freshness-status";
import { DiscoveryControls, DiscoveryEmpty, DiscoveryPagination } from "@/components/discovery-controls";
import { UpdateRows } from "@/components/cards";
import { ChangeList, GapWall, VerdictList } from "@/components/changes";
import { verdicts } from "@/lib/cross-check";
import { changes, gapLine, gaps } from "@/lib/history";
import { PICKS } from "../../../content/picks";

export const dynamic = "force-dynamic";
export const metadata = { title: "最近变化", description: "国内外的差距大了还是小了，这个月榜上动了什么，站里的推荐要不要跟着换。" };
export default async function DiscoverPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [catalog, raw] = await Promise.all([getCatalog(), searchParams]);
  const query = readDiscoveryQuery(raw, "update"), result = browseUpdates(catalog, query), wall = gaps();
  return <div className="container list-page">
    <header className="page-top"><h1>最近变了什么</h1><p className="page-lead">先看差距是大了还是小了，再看手上用的要不要换。融资、谁挖了谁，这里不收。</p></header>
    <section className="part" aria-labelledby="gap-title"><header><h2 id="gap-title">国内的追上多少了</h2><p>{gapLine(wall)}。</p></header><GapWall gaps={wall} /></section>
    <section className="part" aria-labelledby="moves-title"><header><h2 id="moves-title">这个月，榜上动了什么</h2></header><ChangeList changes={changes()} scenes={PICKS.map(({ slug, title }) => ({ slug, title }))} /></section>
    <section className="part" aria-labelledby="keep-title"><header><h2 id="keep-title">站里的推荐要不要跟着换</h2></header><VerdictList verdicts={verdicts(PICKS)} /></section>
    <section className="part" id="news" aria-labelledby="news-title"><header><h2 id="news-title">功能和价钱上的变化</h2></header>
    <DiscoveryControls path="/discover" query={query} label="找一条变化" placeholder="工具名或要做的事" selectors={[{ key: "task", label: "任务", emptyLabel: "全部任务", options: catalog.tasks.map(item => ({ value: item.id, label: item.title, aliases: [item.slug] })) }]} />
    {result.invalidPage && <p className="notice" role="status">页码不对，先给你看第一页。</p>}
    {result.items.length ? <UpdateRows updates={result.items} catalog={catalog} /> : <DiscoveryEmpty path="/discover" query={query} result={result} noun="变化" fallback={{ href: query.task ? `/methods?task=${encodeURIComponent(query.task)}` : "/methods", label: "看已有方法" }} />}
    <DiscoveryPagination path="/discover" query={query} result={result} />
    <FreshnessStatus value={getPublicFreshness()} />
    </section>
  </div>;
}
