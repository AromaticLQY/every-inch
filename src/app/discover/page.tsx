import { getCatalog } from "@/lib/content";
import { browseUpdates, readDiscoveryQuery } from "@/lib/discovery";
import { getPublicFreshness } from "@/server/source-freshness";
import { FreshnessStatus } from "@/components/freshness-status";
import { DiscoveryControls, DiscoveryEmpty, DiscoveryPagination } from "@/components/discovery-controls";
import { UpdateRows } from "@/components/cards";

export const dynamic = "force-dynamic";
export const metadata = { title: "最近变化" };
export default async function DiscoverPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [catalog, raw] = await Promise.all([getCatalog(), searchParams]);
  const query = readDiscoveryQuery(raw, "update"), result = browseUpdates(catalog, query);
  return <div className="container list-page">
    <header className="page-top"><h1>最近变了什么</h1><p className="page-lead">只收会影响你怎么做的变化。融资、跑分、谁挖了谁，这里不收。</p></header>
    <DiscoveryControls path="/discover" query={query} label="找一条变化" placeholder="工具名或要做的事" selectors={[{ key: "task", label: "任务", emptyLabel: "全部任务", options: catalog.tasks.map(item => ({ value: item.id, label: item.title, aliases: [item.slug] })) }]} />
    {result.invalidPage && <p className="notice" role="status">页码不对，先给你看第一页。</p>}
    {result.items.length ? <UpdateRows updates={result.items} catalog={catalog} level="h2" /> : <DiscoveryEmpty path="/discover" query={query} result={result} noun="变化" fallback={{ href: query.task ? `/methods?task=${encodeURIComponent(query.task)}` : "/methods", label: "看已有方法" }} />}
    <DiscoveryPagination path="/discover" query={query} result={result} />
    <FreshnessStatus value={getPublicFreshness()} />
  </div>;
}
