import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCatalog, getProductFacts } from "@/lib/content";
import { SourceReferences } from "@/components/research-ui";
import { ProductFacts } from "@/components/product-facts";
import { choicesFor, STRENGTH } from "@/lib/picks";
import { MethodRows } from "@/components/cards";
import { MiniBoard } from "@/components/stage";
import { ToolMark } from "@/components/tool-mark";
import { isBar } from "@/lib/boards";
import { monthOf, shortName } from "@/lib/evidence-label";
import { productOf } from "@/lib/tools";
import { BOARDS } from "../../../../content/boards";
import { PICKS } from "../../../../content/picks";
import "@/components/evaluation.css";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [catalog, { slug }] = await Promise.all([getCatalog(), params]);
  const item = catalog.products.find(entry => entry.slug === slug || entry.id === slug);
  return { title: item?.name ?? "工具详情", description: item?.summary };
}
export default async function ToolDetailPage({ params }: Props) {
  const [catalog, { slug }] = await Promise.all([getCatalog(), params]);
  const product = catalog.products.find(item => item.slug === slug || item.id === slug);
  if (!product) notFound();
  const facts = await getProductFacts(product.id), priceSource = catalog.sources.find(item => item.id === product.pricingSourceId);
  const choices = choicesFor(PICKS, product.id), methods = catalog.methods.filter(item => item.productIds.includes(product.id)), suites = catalog.suites.filter(item => item.candidates.some(entry => entry.productId === product.id));
  const mine = (name: string) => productOf(name) === product.id;
  const scores = PICKS.flatMap(pick => (BOARDS[pick.slug] ?? []).filter(isBar).filter(board => board.rows.some(row => mine(row.name))).map(board => { const source = pick.evidence.find(item => item.id === board.evidence)!; return { slug: pick.slug, board, source: { name: shortName(source.name), month: monthOf(source.testedAt) } }; }));
  const charts = (list: typeof scores) => <div className="mini-boards">{list.map(({ slug, board, source }) => <div key={`${slug}-${board.id}`} className="mini-hold" data-scene={slug}><MiniBoard board={board} source={source} focus={board.rows.filter(row => mine(row.name)).map(row => row.name)} /></div>)}</div>;
  return <div className="container tool-page">
    <header className="page-top"><nav className="crumbs" aria-label="当前位置"><Link href="/tools">工具库</Link><span aria-current="page">{product.category}</span></nav><h1 className="tool-name"><ToolMark name={product.name} size={56} />{product.name}</h1><p className="page-lead">{product.summary}</p><p className="method-actions"><a className="button" href={product.url} target="_blank" rel="noopener noreferrer">打开官网</a><Link className="button secondary" href={`/versus?a=${product.id}`}>和别的摆一起比</Link></p></header>
    <section className="part" aria-labelledby="facts-title"><header><h2 id="facts-title">用之前先看</h2></header><dl className="facts">
      <div><dt>多少钱</dt><dd>{product.pricing}{product.pricingCheckedAt && priceSource ? <span className="source-line"><a href={priceSource.url} target="_blank" rel="noopener noreferrer">{priceSource.name}</a><span>{Number(product.pricingCheckedAt.slice(5, 7))} 月 {Number(product.pricingCheckedAt.slice(8, 10))} 日看的，付款前再看一眼</span></span> : <span className="source-line">我们没查到能公开核对的价格页。</span>}</dd></div>
      <div><dt>怎么用上</dt><dd>{product.setup}{product.region}。</dd></div>
      <div><dt>材料安全</dt><dd>{product.privacy}</dd></div>
      <div><dt>能导出</dt><dd>{product.exportFormats.join("、") || "还没核对"}</dd></div>
    </dl></section>
    {choices.length > 0 && <section className="part" aria-labelledby="choices-title"><header><h2 id="choices-title">什么时候选它</h2></header><ul className="rows choice-rows">{choices.map(item => <li key={`${item.slug}-${item.id}`}><Link href={`/picks/${item.slug}?for=${item.id}`}><h3>{item.label}</h3><p>{item.title}</p><span>{STRENGTH[item.strength]}</span></Link></li>)}</ul></section>}
    {scores.length > 0 && <section className="part" aria-labelledby="scores-title"><header><h2 id="scores-title">别人测它，拿了多少分</h2><p>标亮的就是它。只在同一张图里比高低。</p><Link className="go" href="/evaluations">全部测评数据</Link></header>{charts(scores.slice(0, 6))}{scores.length > 6 && <details className="more-scores"><summary>再看 {scores.length - 6} 张</summary>{charts(scores.slice(6))}</details>}</section>}
    {methods.length > 0 && <section className="part" id="related-methods" aria-labelledby="methods-title"><header><h2 id="methods-title">拿它做这几件事</h2></header><MethodRows methods={methods} catalog={catalog} /></section>}
    {suites.length > 0 && <section className="part" aria-labelledby="suites-title"><header><h2 id="suites-title">考考它</h2><p>它还没交过卷，你可以先替它考一场。</p></header><ul className="rows">{suites.map(suite => <li key={suite.id}><Link href={`/evaluations/${suite.slug}`}><h3>{catalog.tasks.find(item => item.id === suite.taskId)?.title ?? suite.title}</h3><span>{suite.cases.length} 道题</span></Link></li>)}</ul></section>}
    <details className="method-more"><summary>官方说法和维护记录</summary><div>{product.claims.map(item => <p key={item.text}>{item.text} <SourceReferences ids={item.sourceIds} sources={catalog.sources} />{item.note && <small>{item.note}</small>}</p>)}<ProductFacts facts={facts} /></div></details>
  </div>;
}
