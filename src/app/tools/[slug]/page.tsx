import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCatalog, getProductFacts } from "@/lib/content";
import { SourceReferences } from "@/components/research-ui";
import { OrgModels } from "@/components/org-models";
import { Profile, scenesOf } from "@/components/profile";
import { ProductFacts } from "@/components/product-facts";
import { methodsFor } from "@/lib/method-picks";
import { leadOf } from "@/lib/rights";
import { choicesFor } from "@/lib/picks";
import { MethodRows } from "@/components/cards";
import { MiniBoard } from "@/components/stage";
import { ToolMark } from "@/components/tool-mark";
import { fromOf } from "@/lib/tools";
import { isBar } from "@/lib/boards";
import { monthOf, shortName } from "@/lib/evidence-label";
import { dateText, glue, keyOf, ORG_OF, standing } from "@/lib/arena";
import { profile, rivalsOf } from "@/lib/history";
import { FROM_NAME, fromOrg, MAKERS } from "@/lib/makers";
import { besideOf } from "@/lib/shelf";
import { productOf } from "@/lib/tools";
import { BOARDS } from "../../../../content/boards";
import { PICKS } from "../../../../content/picks";
import "@/components/evaluation.css";
import { live } from "@/lib/live";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () => [...(await getCatalog()).products.map(item => item.slug), ...Object.keys(MAKERS).filter(org => !Object.values(ORG_OF).includes(org) && profile(org).length)].map(slug => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [catalog, { slug }] = await Promise.all([getCatalog(), params]);
  const item = catalog.products.find(entry => entry.slug === slug || entry.id === slug);
  const maker = MAKERS[slug];
  return { title: item?.name ?? maker?.name ?? "工具详情", description: item?.summary ?? (maker ? `${maker.name}在真人盲测里排第几，行在哪。` : undefined) };
}
/** 榜上有、工具库还没收的：只放盲测成绩，别的照实说还没核。 */
function MakerPage({ org }: { org: string }) {
  const maker = MAKERS[org], names = [...new Set([maker.name, maker.image, maker.video].filter(name => name !== undefined))], rivals = rivalsOf(org), keys = [keyOf(org), ...rivals.map(item => keyOf(item.org, item.name))], scenes = scenesOf(org, PICKS);
  return <div className="container tool-page">
    <header className="page-top" data-from={fromOrg(maker)}><nav className="crumbs" aria-label="当前位置"><Link href="/tools">工具库</Link><span aria-current="page">{FROM_NAME[fromOrg(maker)]}</span></nav><h1 className="tool-name"><ToolMark name={maker.name} size={56} />{maker.name}</h1><p className="page-lead">{glue(maker.company, "的产品")}{names.length > 1 && `，榜上还有${names.slice(1).join("、")}`}。价钱和使用条件我们还没核过，先看盲测成绩。</p>{rivals.length > 0 && <p className="method-actions"><Link className="button" href={`/versus?t=${keys.join(",")}`}>{glue("和", rivals.map(item => item.name).join("、"), "摆一起比")}</Link></p>}</header>
    <Profile org={org} name={maker.name} />
    <OrgModels org={org} name={maker.name} />
    {scenes.length > 0 && <section className="part" aria-labelledby="maker-scenes"><header><h2 id="maker-scenes">拿它做什么</h2></header><ul className="rows choice-rows">{scenes.map(item => <li key={item.slug}><Link href={`/picks/${item.slug}`}><h3>{item.title}</h3><p>{item.why}</p><span>看这件事怎么做</span></Link></li>)}</ul></section>}
  </div>;
}
export default async function ToolDetailPage({ params }: Props) {
  await live();
  const [catalog, { slug }] = await Promise.all([getCatalog(), params]);
  const product = catalog.products.find(item => item.slug === slug || item.id === slug);
  if (!product) { if (!MAKERS[slug] || Object.values(ORG_OF).includes(slug) || !profile(slug).length) notFound(); return <MakerPage org={slug} />; }
  const facts = await getProductFacts(product.id), priceSource = catalog.sources.find(item => item.id === product.pricingSourceId);
  const choices = choicesFor(PICKS, product.id), methods = methodsFor(catalog, product.id), suites = catalog.suites.filter(item => item.candidates.some(entry => entry.productId === product.id));
  const beside = besideOf(PICKS, product.id);
  const board = standing(product.id), near = board ? rivalsOf(board.org, board.only) : [];
  // 没上榜的画图工具，拿榜上的即梦和可灵陪它比价钱和条件。
  const rivals = near.length || product.category !== "画图和视频" ? near : [{ org: "bytedance", name: "即梦" }, { org: "kling", name: "可灵" }], keys = [product.id, ...rivals.map(item => keyOf(item.org, item.name))];
  // 用户协议没读到的，手上那份出处说的是材料安全。
  const read = Boolean(product.rights) && product.commercial !== "unread";
  const place = catalog.sources.find(item => item.id === product.regionSourceId);
  const papers = catalog.sources.filter(item => product.policySourceIds?.includes(item.id)), policy = papers.length > 0 && <span className="source-line">{papers.map(item => <a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer">{item.name}</a>)}<span>{papers[0].checkedAt && `${dateText(papers[0].checkedAt)}看的，条款会改`}</span></span>;
  const mine = (name: string) => productOf(name) === product.id;
  const scores = PICKS.flatMap(pick => (BOARDS[pick.slug] ?? []).filter(isBar).filter(board => board.rows.some(row => mine(row.name))).map(board => { const source = pick.evidence.find(item => item.id === board.evidence)!; return { slug: pick.slug, board, source: { name: shortName(source.name), month: monthOf(source.testedAt) } }; }));
  const charts = (list: typeof scores) => <div className="mini-boards">{list.map(({ slug, board, source }) => <div key={`${slug}-${board.id}`} className="mini-hold" data-scene={slug}><MiniBoard board={board} source={source} focus={board.rows.filter(row => mine(row.name)).map(row => row.name)} /></div>)}</div>;
  return <div className="container tool-page">
    <header className="page-top" data-from={fromOf(product.name)}><nav className="crumbs" aria-label="当前位置"><Link href="/tools">工具库</Link><span aria-current="page">{product.category}</span></nav><h1 className="tool-name"><ToolMark name={product.name} size={56} />{product.name}</h1><p className="page-lead">{product.summary}</p><p className="method-actions"><a className="button" href={product.url} target="_blank" rel="noopener noreferrer">打开官网</a><Link className="button secondary" href={rivals.length ? `/versus?t=${keys.join(",")}` : `/versus?a=${product.id}`}>{rivals.length ? glue("和", rivals.map(item => item.name).join("、"), "摆一起比") : "和别的摆一起比"}</Link></p></header>
    {board && <Profile {...board} name={product.name} />}
    {board && !board.only && <OrgModels org={board.org} name={product.name} />}
    <section className="part" aria-labelledby="facts-title"><header><h2 id="facts-title">用之前先看</h2></header><dl className="facts">
      <div><dt>多少钱</dt><dd>{product.pricing}{product.pricingCheckedAt && priceSource ? <span className="source-line"><a href={priceSource.url} target="_blank" rel="noopener noreferrer">{priceSource.name}</a><span>{dateText(product.pricingCheckedAt)}看的，付款前再看一眼</span></span> : <span className="source-line">我们没查到能公开核对的价格页。</span>}</dd></div>
      <div><dt>怎么用上</dt><dd>{product.setup}{product.region}。{place && <span className="source-line"><a href={place.url} target="_blank" rel="noopener noreferrer">{place.name}</a>{place.checkedAt && <span>{dateText(place.checkedAt)}看的</span>}</span>}</dd></div>
      <div><dt>材料安全</dt><dd>{product.privacy}{!read && policy}</dd></div>
      {product.rights && <div><dt>能不能商用</dt><dd>{leadOf(product.commercial) && <><b>{leadOf(product.commercial)}</b>。</>}{product.rights}{read && policy}</dd></div>}
      <div><dt>能导出</dt><dd>{product.exportFormats.join("、") || "还没核对"}</dd></div>
    </dl></section>
    {choices.length > 0 && <section className="part" aria-labelledby="choices-title"><header><h2 id="choices-title">什么时候选它</h2></header><ul className="rows choice-rows">{choices.map(item => <li key={`${item.slug}-${item.id}`}><Link href={`/picks/${item.slug}?for=${item.id}`}><h3>{item.label}</h3><p>{item.title}</p><span>{item.strength}</span></Link></li>)}</ul></section>}
    {beside && <section className="part" aria-labelledby="beside-title"><header><h2 id="beside-title">和同类放一起</h2></header><ul className="rows choice-rows"><li><Link href={`/picks/${beside.slug}#shelf`}><h3>{beside.shelf!.rows.length} 款比条款</h3><p>没找到可信的测评，先比能不能商用、不花钱能做到哪、材料会去哪。</p><span>{beside.title}</span></Link></li></ul></section>}
    {scores.length > 0 && <section className="part" aria-labelledby="scores-title"><header><h2 id="scores-title">落到具体的事，单篇测评怎么说</h2><p>标亮的就是它。多数是一个人打的分，只供参考。</p><Link className="go" href="/evaluations">全部测评数据</Link></header>{charts(scores.slice(0, 6))}{scores.length > 6 && <details className="more-scores"><summary>再看 {scores.length - 6} 张</summary>{charts(scores.slice(6))}</details>}</section>}
    {methods.length > 0 && <section className="part" id="related-methods" aria-labelledby="methods-title"><header><h2 id="methods-title">拿它做这几件事</h2></header><MethodRows methods={methods} catalog={catalog} /></section>}
    {suites.length > 0 && <section className="part" aria-labelledby="suites-title"><header><h2 id="suites-title">准备考它的题</h2><p>题和标准答案先摆出来，还没考。没考过就不打分。</p></header><ul className="rows">{suites.map(suite => <li key={suite.id}><Link href={`/evaluations/${suite.slug}`}><h3>{catalog.tasks.find(item => item.id === suite.taskId)?.title ?? suite.title}</h3><span>{suite.cases.length} 道题</span></Link></li>)}</ul></section>}
    <details className="method-more"><summary>官方说法和维护记录</summary><div>{product.claims.map(item => <p key={item.text}>{item.text} <SourceReferences ids={item.sourceIds} sources={catalog.sources} />{item.note && <small>{item.note}</small>}</p>)}<ProductFacts facts={facts} /></div></details>
  </div>;
}
