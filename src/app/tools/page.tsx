import { getCatalog } from "@/lib/content";
import { browseProducts, readDiscoveryQuery } from "@/lib/discovery";
import { DiscoveryControls, DiscoveryEmpty, DiscoveryPagination } from "@/components/discovery-controls";
import { ToolRow } from "@/components/discovery-cards";

export const dynamic = "force-dynamic";
export const metadata = { title: "工具库" };
export default async function ToolsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [catalog, raw] = await Promise.all([getCatalog(), searchParams]);
  const query = readDiscoveryQuery(raw, "product"), result = browseProducts(catalog, query);
  const languages = [...new Set(catalog.products.flatMap(item => item.languages))].sort();
  return <div className="container list-page">
    <header className="page-top"><h1>先看免费版够不够用</h1><p className="page-lead">{catalog.products.length} 个工具，按名称排，不排好坏。什么时候选它，写在每一行下面。</p></header>
    <DiscoveryControls path="/tools" query={query} label="找一个工具" placeholder="工具名，或者要做的事" selectors={[
      { key: "task", label: "任务", emptyLabel: "全部任务", options: catalog.tasks.map(item => ({ value: item.id, label: item.title, aliases: [item.slug] })) },
      { key: "language", label: "语言", emptyLabel: "不限语言", options: languages.map(item => ({ value: item, label: item === "zh-CN" ? "中文" : item === "en" ? "英文" : item })) },
    ]} />
    {result.invalidPage && <p className="notice" role="status">页码不对，先给你看第一页。</p>}
    {result.items.length ? <ul className="tools">{result.items.map(product => <ToolRow key={product.id} product={product} catalog={catalog} />)}</ul> : <DiscoveryEmpty path="/tools" query={query} result={result} noun="工具" fallback={{ href: query.task ? `/methods?task=${encodeURIComponent(query.task)}` : "/methods", label: "看已有方法" }} />}
    <DiscoveryPagination path="/tools" query={query} result={result} />
  </div>;
}
