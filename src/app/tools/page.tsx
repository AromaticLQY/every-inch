import { getCatalog } from "@/lib/content";
import { browseProducts, readDiscoveryQuery } from "@/lib/discovery";
import { DiscoveryControls, DiscoveryEmpty, DiscoveryPagination } from "@/components/discovery-controls";
import { ToolLineRow } from "@/components/tool-line";
import { ToolShelf } from "@/components/tool-shelf";
import { MakerRows } from "@/components/profile";
import { ORG_OF, standing } from "@/lib/arena";
import { profile } from "@/lib/history";
import { MAKERS, makersIn } from "@/lib/makers";
import { NEEDS, type Need } from "@/lib/tool-line";
import { GROUPS, shelfOf, toLine } from "@/lib/tool-shelf";
import { PICK_GROUPS, PICKS } from "../../../content/picks";
import "@/app/styles/tools.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "工具库", description: "几十款 AI 工具各适合做什么，多少钱，材料会不会被拿去训练，做出来的东西能不能商用。" };
/** 以前的筛选地址还认，走整页刷新的那一套；现在的条件都在架子上当场筛。 */
const OLD = ["q", "task", "language", "use", "page"];
const single = (value: string | string[] | undefined) => (Array.isArray(value) ? value.join(",") : value ?? "").trim();
export default async function ToolsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [catalog, raw] = await Promise.all([getCatalog(), searchParams]);
  const query = readDiscoveryQuery(raw, "product"), result = browseProducts(catalog, query);
  const plain = !OLD.some(key => raw[key] !== undefined), shown = result.items.map(item => standing(item.id)?.org), rest = (plain ? Object.keys(MAKERS).filter(org => !Object.values(ORG_OF).includes(org)) : makersIn(query.q).filter(org => !shown.includes(org))).filter(org => profile(org).length > 0).sort((a, b) => Number(MAKERS[b].home) - Number(MAKERS[a].home));
  const things = PICK_GROUPS.flatMap(group => group.slugs).map(slug => ({ slug, short: PICKS.find(item => item.slug === slug)!.short })), wanted = single(raw.need).split(","), start = { needs: NEEDS.map(([id]) => id).filter((id: Need) => wanted.includes(id)), thing: things.find(item => item.slug === single(raw.for))?.slug ?? null, q: single(raw.find).slice(0, 60) };
  const languages = [...new Set(catalog.products.flatMap(item => item.languages))].sort();
  const others = rest.length > 0 && <section className="part" aria-labelledby="rest-title"><header><h2 id="rest-title">{plain ? "榜上还有这些" : "榜上有它"}</h2><p>{plain ? "有盲测成绩，价钱和使用条件还没核。" : "点进去看它在每项盲测里排第几。"}</p></header><MakerRows orgs={rest} /></section>;
  return <div className="container list-page">
    <header className="page-top" data-tone="sky"><h1>先看免费版够不够用</h1><p className="page-lead">{catalog.products.length} 款，按用途分好。国内的在前，被选中的事多的在前。</p></header>
    {plain ? <ToolShelf items={shelfOf(catalog)} groups={GROUPS.map(({ id, title }) => ({ id, title }))} things={things} start={start}>{others}</ToolShelf> : <>
    <DiscoveryControls path="/tools" query={query} label="找一个工具" placeholder="工具名，或者要做的事" selectors={[
      { key: "task", label: "任务", emptyLabel: "全部任务", options: catalog.tasks.map(item => ({ value: item.id, label: item.title, aliases: [item.slug] })) },
      { key: "language", label: "语言", emptyLabel: "不限语言", options: languages.map(item => ({ value: item, label: item === "zh-CN" ? "中文" : item === "en" ? "英文" : item })) },
      { key: "use", label: "拿去商用", emptyLabel: "不限", options: [{ value: "ok", label: "可以，或者内容归你" }, { value: "no", label: "协议写着非商用" }] },
    ]} />
    {result.invalidPage && <p className="notice" role="status">页码不对，先给你看第一页。</p>}
    {result.items.length ? <><h2 className="sr-only">找到的</h2><ul className="tool-lines">{result.items.map(product => <ToolLineRow key={product.id} item={toLine(product)} />)}</ul></> : rest.length > 0 ? null : <DiscoveryEmpty path="/tools" query={query} result={result} noun="工具" fallback={{ href: query.task ? `/methods?task=${encodeURIComponent(query.task)}` : "/methods", label: "看已有方法" }} />}
    <DiscoveryPagination path="/tools" query={query} result={result} /></>}
    {!plain && others}
  </div>;
}
