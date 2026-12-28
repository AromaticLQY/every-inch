import Link from "next/link";
import Form from "next/form";
import { Search } from "lucide-react";
import { getCatalog } from "@/lib/content";
import { SEARCH_KINDS, SEARCH_QUERY_LIMIT, searchCatalog, type SearchHit, type SearchKind } from "@/lib/search";
import { PRACTICE_BY_METHOD } from "../../../content/practice";
import { ToolMark } from "@/components/tool-mark";
import { EmptyState } from "@/components/ui";
import { MethodRows, SceneRows, UpdateRows } from "@/components/cards";
import { choicesFor, findPicks } from "@/lib/picks";
import { inline } from "@/lib/tools";
import { standing } from "@/lib/arena";
import { profile } from "@/lib/history";
import { makersIn } from "@/lib/makers";
import { MakerRows } from "@/components/profile";
import { find, FIND_NAME } from "@/lib/find";
import { findIndex } from "@/lib/find-index";
import { PICKS } from "../../../content/picks";

export const dynamic = "force-dynamic";
const PAGE = 24;
const NAMES: Record<SearchKind, string> = { task: "方法", method: "方法", evaluation: "考题", product: "工具", update: "最近变化", skill: "小工序" };
const EXAMPLES = ["汇报 PPT", "会议 负责人", "Excel 去重", "商品上架", "出练习题"];
type Query = Record<string, string | string[] | undefined>;
const single = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";
export async function generateMetadata({ searchParams }: { searchParams: Promise<Query> }) {
  const q = single((await searchParams).q).trim().slice(0, 40);
  return { title: q ? `搜“${q}”` : "搜索", robots: { index: false } };
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<Query> }) {
  const [raw, catalog] = await Promise.all([searchParams, getCatalog()]);
  const query = single(raw.q).trim(), asked = SEARCH_KINDS.find(value => value === single(raw.kind));
  // 任务和方法一一对应，同一件事只出现一次。
  const kind = asked === "task" ? "method" : asked;
  const start = Number(single(raw.offset)), offset = Number.isSafeInteger(start) && start > 0 ? start : 0;
  const result = searchCatalog(catalog, query, { kind, offset, limit: PAGE, skip: ["task"] });
  const kinds = SEARCH_KINDS.filter(value => value !== "task" && (result.counts[value] > 0 || value === kind));
  const picks = !kind && !offset ? findPicks(PICKS, query) : [];
  // 搜的就是某个工具：直接说什么时候该选它。
  const named = !kind && !offset && query ? catalog.products.find(item => query.toLowerCase().includes(item.name.toLowerCase())) : undefined, when = named ? choicesFor(PICKS, named.id) : [];
  // 榜上有、这次搜索没带出来的那几家。
  const listed = result.hits.filter(hit => hit.kind === "product").map(hit => standing(hit.id)?.org), makers = !kind && !offset ? makersIn(query).filter(org => !listed.includes(org) && profile(org).length > 0) : [];
  // 型号、盲测、说明文章不在目录库里，用即时搜索那一套找。
  const direct = !kind && !offset && query ? find(findIndex(catalog), query).filter(item => !["scene", "method"].includes(item.k) && !(item.k === "tool" && item.u.startsWith("/tools/"))).slice(0, 10) : [];
  const all = Object.values(result.counts).reduce((sum, count) => sum + count, 0);
  const path = (next?: SearchKind, from = 0) => `/search?${new URLSearchParams({ q: result.query, ...(next && { kind: next }), ...(from && { offset: String(from) }) })}`;
  const groups = (["method", "evaluation", "update", "skill", "product"] as const).filter(value => result.hits.some(hit => hit.kind === value)).map(value => ({ kind: value, hits: result.hits.filter(hit => hit.kind === value) }));
  return <div className="container list-page">
    <header className="page-top">
      <h1>{query ? `搜“${query.slice(0, 40)}”` : "想做完哪件事？"}</h1>
      <Form action="/search" className="search-bar" role="search">
        <Search size={20} aria-hidden="true" />
        <label className="sr-only" htmlFor="search-q">搜方法、考题和工具</label>
        <input key={query} id="search-q" type="search" name="q" defaultValue={query.slice(0, SEARCH_QUERY_LIMIT)} placeholder="PPT、会议、商品文案…" maxLength={SEARCH_QUERY_LIMIT} required autoComplete="off" />
        {kind && <input type="hidden" name="kind" value={kind} />}
        <button className="button" type="submit">找</button>
      </Form>
      {query && all > 0 ? <nav className="words" aria-label="只看一类">
        <Link prefetch={false} href={path()} aria-current={kind ? undefined : "page"}>全部 {all}</Link>
        {kinds.map(value => <Link key={value} prefetch={false} href={path(value)} aria-current={kind === value ? "page" : undefined}>{NAMES[value]} {result.counts[value]}</Link>)}
      </nav> : <nav className="words" aria-label="搜索示例">{EXAMPLES.map(example => <Link key={example} prefetch={false} href={`/search?q=${encodeURIComponent(example)}`}>{example}</Link>)}</nav>}
    </header>
    {named && when.length > 0 && <section className="part"><header><h2>什么时候选{inline(named.name).trimEnd()}</h2><Link className="go" href={`/versus?a=${named.id}`}>和别的摆一起比</Link></header><ul className="rows">{when.map(item => <li key={`${item.slug}-${item.id}`}><Link href={`/picks/${item.slug}?for=${item.id}`}><h3>{item.label}</h3><p>{item.title}</p></Link></li>)}</ul></section>}
    {picks.length > 0 && <section className="part"><header><h2>该用哪个 AI</h2></header><SceneRows picks={picks} /></section>}
    {direct.length > 0 && <section className="part"><header><h2>直接去</h2></header><ul className="rows">{direct.map(item => <li key={item.u}><Link href={item.u}><h3>{item.m && <ToolMark name={item.m} size={26} />}{item.t}</h3><p>{item.s}</p><span>{FIND_NAME[item.k]}</span></Link></li>)}</ul></section>}
    {makers.length > 0 && <section className="part"><header><h2>榜上有它</h2><p>点进去看它在每项盲测里排第几。</p></header><MakerRows orgs={makers} /></section>}
    {!query ? <section className="part"><header><h2>或者直接挑一件</h2><Link className="go" href="/methods">全部方法</Link></header><MethodRows methods={catalog.methods.slice(0, 4)} catalog={catalog} /></section>
      : result.issue ? <EmptyState title={result.issue === "no_keywords" ? "写具体一点" : "太长了，缩短一点"} description={result.issue === "no_keywords" ? "比如“会议”“商品上架”，或者工具名。" : "200 个字、24 个词以内。"} />
      : !result.total ? picks.length || makers.length || direct.length ? null : (kind && all ? <EmptyState title="没找到" description={`别的类别里有 ${all} 条。`} action={<Link className="button secondary" href={path()}>看全部</Link>} /> : <section className="part"><header><h2>站里还没有这个</h2><p>现在写透的是这 {PICKS.length} 件事。换个说法再搜一次，或者从这里面挑。</p></header><SceneRows picks={PICKS} /></section>)
      : !result.hits.length ? <EmptyState title="这一页没有了" action={<Link className="button secondary" href={path(kind)}>回到第一页</Link>} />
      : <>{groups.map(group => <section className="part" key={group.kind}><header><h2>{NAMES[group.kind]}</h2></header><Found kind={group.kind} hits={group.hits} catalog={catalog} /></section>)}</>}
    {(offset > 0 && result.hits.length > 0 || result.nextOffset !== null) && <nav className="discovery-pagination" aria-label="搜索结果分页">{offset > 0 ? <Link className="button secondary" href={path(kind, Math.max(0, offset - PAGE))}>上一页</Link> : <span />}<span>第 {Math.floor(offset / PAGE) + 1} 页</span>{result.nextOffset !== null ? <Link className="button secondary" href={path(kind, result.nextOffset)}>下一页</Link> : <span />}</nav>}
  </div>;
}

function Found({ kind, hits, catalog }: { kind: SearchKind; hits: SearchHit[]; catalog: Awaited<ReturnType<typeof getCatalog>> }) {
  if (kind === "method") return <MethodRows methods={hits.flatMap(hit => catalog.methods.find(item => item.id === hit.id) ?? [])} catalog={catalog} />;
  if (kind === "update") return <UpdateRows updates={hits.flatMap(hit => catalog.updates.find(item => item.id === hit.id) ?? [])} catalog={catalog} />;
  return <ul className="rows">{hits.map(hit => {
    const suite = kind === "evaluation" ? catalog.suites.find(item => item.id === hit.id) : undefined;
    return <li key={hit.id}><Link href={hit.url}><h3>{kind === "product" && <ToolMark name={hit.title} size={26} />}{suite ? PRACTICE_BY_METHOD.get(suite.taskId)?.trap ?? suite.title : hit.title}</h3><p>{suite ? catalog.tasks.find(item => item.id === suite.taskId)?.title : hit.summary}</p>{suite && <span>{suite.cases.length} 道题</span>}</Link></li>;
  })}</ul>;
}
