import { getCatalog } from "@/lib/content";
import { browseProducts, readDiscoveryQuery } from "@/lib/discovery";
import { DiscoveryControls, DiscoveryEmpty, DiscoveryPagination } from "@/components/discovery-controls";
import { ToolRow } from "@/components/discovery-cards";
import { MakerRows } from "@/components/profile";
import { ORG_OF, standing } from "@/lib/arena";
import { profile } from "@/lib/history";
import { MAKERS, makersIn } from "@/lib/makers";
import { isAway } from "@/lib/tools";

export const dynamic = "force-dynamic";
export const metadata = { title: "工具库", description: "几十款 AI 工具各适合做什么，多少钱，材料会不会被拿去训练，做出来的东西能不能商用。" };
const GROUPS = [
  { id: "chat", title: "聊天、写东西、读材料", has: ["AI 助手"] },
  { id: "office", title: "做汇报和文档", has: ["办公助手", "协作文档"] },
  { id: "picture", title: "画图、视频和排版", has: ["画图和视频", "视觉设计", "视觉解释"] },
  { id: "local", title: "收资料，自己电脑上跑", has: ["材料研究", "资料收藏", "本地表格", "本地脚本"] },
];
export default async function ToolsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [catalog, raw] = await Promise.all([getCatalog(), searchParams]);
  const query = readDiscoveryQuery(raw, "product"), result = browseProducts(catalog, query);
  const plain = !Object.keys(raw).length, shown = result.items.map(item => standing(item.id)?.org), rest = (plain ? Object.keys(MAKERS).filter(org => !Object.values(ORG_OF).includes(org)) : makersIn(query.q).filter(org => !shown.includes(org))).filter(org => profile(org).length > 0).sort((a, b) => Number(MAKERS[b].home) - Number(MAKERS[a].home));
  const groups = GROUPS.map(group => ({ ...group, items: catalog.products.filter(item => group.has.includes(item.category)).sort((a, b) => Number(isAway(a.name)) - Number(isAway(b.name)) || a.name.localeCompare(b.name, "zh-CN")) })).filter(group => group.items.length);
  const languages = [...new Set(catalog.products.flatMap(item => item.languages))].sort();
  return <div className="container list-page">
    <header className="page-top"><h1>先看免费版够不够用</h1><p className="page-lead">{catalog.products.length} 个工具，按用途分好。组里国内的在前，不排好坏。</p></header>
    <DiscoveryControls path="/tools" query={query} label="找一个工具" placeholder="工具名，或者要做的事" selectors={[
      { key: "task", label: "任务", emptyLabel: "全部任务", options: catalog.tasks.map(item => ({ value: item.id, label: item.title, aliases: [item.slug] })) },
      { key: "language", label: "语言", emptyLabel: "不限语言", options: languages.map(item => ({ value: item, label: item === "zh-CN" ? "中文" : item === "en" ? "英文" : item })) },
      { key: "use", label: "拿去商用", emptyLabel: "不限", options: [{ value: "ok", label: "可以，或者内容归你" }, { value: "no", label: "协议写着非商用" }] },
    ]} />
    {result.invalidPage && <p className="notice" role="status">页码不对，先给你看第一页。</p>}
    {plain ? groups.map(group => <section className="tool-group" key={group.title} aria-labelledby={`group-${group.id}`}><h2 id={`group-${group.id}`}>{group.title}<small>{group.items.length} 个</small></h2><ul className="tools">{group.items.map(product => <ToolRow key={product.id} product={product} catalog={catalog} />)}</ul></section>) : result.items.length ? <ul className="tools is-flat">{result.items.map(product => <ToolRow key={product.id} product={product} catalog={catalog} />)}</ul> : rest.length > 0 ? null : <DiscoveryEmpty path="/tools" query={query} result={result} noun="工具" fallback={{ href: query.task ? `/methods?task=${encodeURIComponent(query.task)}` : "/methods", label: "看已有方法" }} />}
    {!plain && <DiscoveryPagination path="/tools" query={query} result={result} />}
    {rest.length > 0 && <section className="part" aria-labelledby="rest-title"><header><h2 id="rest-title">{plain ? "榜上还有这些" : "榜上有它"}</h2><p>{plain ? "有盲测成绩，价钱和使用条件还没核。" : "点进去看它在每项盲测里排第几。"}</p></header><MakerRows orgs={rest} /></section>}
  </div>;
}
