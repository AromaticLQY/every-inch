import type { Metadata } from "next";
import Link from "next/link";
import { MetricHint, Term } from "@/components/term";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { ToolMark } from "@/components/tool-mark";
import { partOf } from "@/lib/all-boards";
import { dateText, keyOf, money } from "@/lib/arena";
import { TEST_GROUPS, testOf } from "@/lib/arena-tests";
import { MAKERS } from "@/lib/makers";
import { monthText } from "@/lib/dates";
import { axisOf, edge, EXAM_LABEL, metricOf, placeOf, round2, show, stepName, STEPS, tokens, valueOf, type MetricId, type Model } from "@/lib/metrics";
import type { ExamId } from "@/lib/model-types";
import { ALL, before, betterDeals, cheaperPeers, META, modelOf, rowOf, versions } from "@/lib/models";
import "@/app/styles/models.css";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => ALL.map(item => ({ slug: item.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const model = modelOf((await params).slug); return model ? { title: `${model.name} 强不强、贵不贵`, description: `${model.name}（${model.product}）的综合考试、真人盲测、编造率和接口价，放在 ${ALL.length} 款里看排第几。` } : {}; }
const SHOWN: MetricId[] = ["eci", "vote", "facts", "science", "maths", "code", "look", "madeUp", "cost", "context"], READS: Record<string, string> = { image: "图片", pdf: "PDF", audio: "声音", video: "视频" };
const width = (part: number) => ({ "--w": `${part}%` }) as CSSProperties;

/** 一条带子：每根细线是一款型号，圆点是这一款。越靠右越好。 */
function Strip({ model, id }: { model: Model; id: MetricId }) {
  const axis = axisOf(ALL, id), flip = metricOf(id)!.better === "low", x = (value: number) => { const at = axis.at(value); return round2((flip ? 1 - at : at) * 100); }, mine = valueOf(model, id);
  return <span className="beam" aria-hidden="true"><svg viewBox="0 0 100 20" preserveAspectRatio="none"><path vectorEffect="non-scaling-stroke" d={ALL.flatMap(item => { const value = valueOf(item, id); return value === null ? [] : `M${x(value)} 4V16`; }).join("")} /></svg>{mine !== null && <em style={{ left: `${x(mine)}%` }} />}</span>;
}
function Cards({ models, than }: { models: Model[]; than: Model }) {
  return <div className="model-links">{models.map(item => <Link key={item.slug} href={`/models?pin=${than.slug},${item.slug}#side-by-side`}><ToolMark name={item.product} size={34} /><b>{item.name}</b><span>{item.eci ? `综合考试 ${show("eci", item.eci[0])}，` : ""}一份活 {show("cost", item.cost)}</span></Link>)}</div>;
}

export default async function ModelPage({ params }: Props) {
  const model = modelOf((await params).slug), row = model && rowOf(model.slug); if (!model || !row) notFound();
  const maker = MAKERS[model.org], place = placeOf(model, "eci", ALL), vote = placeOf(model, "vote", ALL), price = placeOf(model, "cost", ALL), deals = betterDeals(model), peers = cheaperPeers(model), family = versions(model), past = before(model), onEdge = edge(ALL, "cost", "eci").includes(model);
  const groups = TEST_GROUPS.map(group => ({ title: group.title, items: group.ids.flatMap(id => { const test = testOf(id)!, mine = row.tests?.[id]; return test.medium === "text" && mine ? [{ test, mine, total: partOf(id)!.total }] : []; }) })).filter(group => group.items.length);
  const best = groups.flatMap(group => group.items).sort((a, b) => a.mine[5] / a.total - b.mine[5] / b.total), ladder = Object.entries(row.ladder ?? {}) as [ExamId, Record<string, number>][];
  const how = price && (price.place <= price.of / 3 ? "算便宜的" : price.place <= price.of * 2 / 3 ? "价钱在中间" : "算贵的");
  return <div className="container list-page" data-from={model.home ? "home" : "away"}>
    <header className="page-top model-top" data-from={model.home ? "home" : "away"}>
      <div><nav className="crumbs" aria-label="现在在哪"><Link href="/models">型号库</Link><span aria-current="page">{model.product}</span></nav><h1><ToolMark name={model.product} size={64} />{model.name}</h1>
        <p className="metadata"><Link className="text-inline" href={`/tools/${keyOf(model.org)}`}>{model.product}</Link><span>{maker.company}</span><span>{model.released.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, "$1 年 $2 月 $3 日")}发布</span><span>{model.home ? "国内直接能用" : "在国内要额外条件"}</span>{model.open && <span><Term id="open-weights">权重公开</Term>，能自己装</span>}</p></div>
      <Link className="button secondary" href={`/models?pin=${model.slug}`}>拿去和别的比</Link>
    </header>
    <p className="model-say">{place ? <>综合考试 <b>{show("eci", valueOf(model, "eci"))} 分</b>，{place.of} 款里排第 {place.place}{place.from !== place.to && `，算上误差，在第 ${place.from} 到第 ${place.to} 之间`}。</> : "综合考试还没有它的成绩。"}{vote && <>真人盲测排第 {vote.place}。</>}{price && model.cost !== null && <>一份活 <b>{money(model.cost)}</b>，{how}，{price.of} 款里第 {price.place} 便宜。</>}{onEdge ? "花同样的钱，库里找不到考得更好的。" : deals.length > 0 && <>花同样的钱或更少，<Link className="text-inline" href={`/models/${deals[0].slug}`}>{deals[0].name}</Link> 考得更好。</>}</p>

    <section className="part" aria-labelledby="all-title"><header><h2 id="all-title">放在所有型号里看</h2><p>一根细线是一款型号，圆点是它。点尺子的名字，看它考什么。</p></header>
      <ul className="strips">{SHOWN.map(id => { const spot = placeOf(model, id, ALL), exam = id === "facts" || id === "science" || id === "maths" || id === "code" || id === "look" ? row.exams?.[id] : undefined; return <li key={id}><h3><MetricHint id={id} /></h3><Strip model={model} id={id} /><b>{show(id, valueOf(model, id))}</b><small>{spot ? `${spot.of} 款里第 ${spot.place}` : "没查到成绩"}{exam?.[1] ? `，误差 ±${exam[1]}` : ""}</small></li>; })}</ul>
      <p className="ends" aria-hidden="true"><span>差</span><span>好</span></p>
    </section>

    {groups.length > 0 && <section className="part" aria-labelledby="task-title"><header><h2 id="task-title">落到具体的事上</h2><p>{best.length > 2 && `名次最靠前的是“${best[0].test.label}”，${best[0].total} 款里第 ${best[0].mine[5]}；最靠后的是“${best.at(-1)!.test.label}”，${best.at(-1)!.total} 款里第 ${best.at(-1)!.mine[5]}。`}同一款开了几个思考档位的，榜上分开算，这里取分最高的那档。</p></header>
      <div className="task-groups">{groups.map(group => <section key={group.title}><h3>{group.title}</h3><ul>{group.items.map(({ test, mine, total }) => <li key={test.id}><Link href={`/evaluations?test=${test.id}&models=all`}>{test.label}</Link><span>第 <b>{mine[5]}</b> / {total}</span><i aria-hidden="true" style={width(Math.max(2, Math.round((1 - (mine[5] - 1) / Math.max(1, total - 1)) * 100)))} /></li>)}</ul></section>)}</div></section>}

    {ladder.length > 0 && <section className="part" aria-labelledby="ladder-title"><header><h2 id="ladder-title">让它多想一会儿，值不值</h2><p>同一款开不同的思考档位，考同一套题。想得越久越慢，也越贵。</p></header>
      <div className="steps-chart">{ladder.map(([exam, steps]) => <div key={exam}><h3>{EXAM_LABEL[exam]}，答对几成</h3><ul>{STEPS.filter(([id]) => steps[id] !== undefined).map(([id]) => <li key={id}><span>{stepName(id)}</span><i aria-hidden="true" style={width(steps[id])} /><b>{steps[id]}%</b></li>)}</ul></div>)}</div>
      <Link className="go" href="/learn/think">别的型号也是这样吗</Link></section>}

    {peers.length + deals.length > 0 && <section className="part" aria-labelledby="swap-title"><header><h2 id="swap-title">换一款试试</h2><p>{deals.length ? "这几款价钱不比它高，综合考试却明显更好。" : "这几款算上误差和它差不多强，价钱不到它的一半。"}点开就是两款对着看。</p></header><Cards models={deals.length ? deals : peers} than={model} /></section>}

    {family.length > 1 && <section className="part" aria-labelledby="line-title"><header><h2 id="line-title">前后几代</h2>{past?.eci && model.eci && <p>比上一代 {past.name} {model.eci[0] >= past.eci[0] ? "多考了" : "少考了"} {Math.abs(model.eci[0] - past.eci[0]).toFixed(1)} 分{model.cost !== null && past.cost !== null && (Math.abs(model.cost - past.cost) < .005 ? "，价钱没变" : `，一份活从 ${money(past.cost)} 变成 ${money(model.cost)}`)}。</p>}</header>
      <div className="sheet-scroll" tabIndex={0} role="group" aria-label="前后几代，可以左右滑"><table className="sheet" role="table" style={{ "--n": 4 } as CSSProperties}><thead role="rowgroup"><tr role="row">{["型号", "发布", "综合考试", "真人盲测", "一份活"].map(name => <th key={name} role="columnheader" scope="col">{name}</th>)}</tr></thead><tbody role="rowgroup">{family.map(item => <tr key={item.slug} role="row"><th role="rowheader" scope="row">{item === model ? <b>{item.name}</b> : <Link href={`/models/${item.slug}`}>{item.name}</Link>}</th>{(["released", "eci", "vote", "cost"] as MetricId[]).map(id => <td key={id} role="cell" data-name={metricOf(id)!.label}>{show(id, valueOf(item, id))}</td>)}</tr>)}</tbody></table></div></section>}

    <section className="part" aria-labelledby="spec-title"><header><h2 id="spec-title">规格和报价</h2></header>
      <dl className="specs">
        <div><dt>一次最多读</dt><dd>{row.context ? `${tokens(row.context)} token` : "没查到"}</dd></div>
        <div><dt>一次最多写</dt><dd>{row.output ? `${row.output >= 10000 ? tokens(row.output) : row.output} token` : "没查到"}</dd></div>
        <div><dt>除了文字还能读</dt><dd>{model.reads.length ? model.reads.map(kind => READS[kind]).join("、") : row.context ? "只读文字" : "没查到"}</dd></div>
        <div><dt>会不会先想再答</dt><dd>{model.thinks ? "会" : row.context ? "不会" : "没查到"}</dd></div>
        <div><dt>知识截止到</dt><dd>{row.cutoff ? monthText(row.cutoff) : "没查到"}{row.cutoff && <small>之后的事要让它上网查</small>}</dd></div>
        <div><dt>接口价，每百万 token</dt><dd>{row.price ? `读 $${row.price[0]}，写 $${row.price[1]}` : "没查到官网价"}{row.price && <small>{[row.price[2] ? `重复读到的部分 $${row.price[2]}` : "", row.via ? `取自${row.via}` : ""].filter(Boolean).join("，")}</small>}</dd></div>
      </dl>
      <p className="quiet">这是接口价，给写程序的人看。在网页和手机上聊，看 <Link className="text-inline" href={`/tools/${keyOf(model.org)}`}>{model.product} 的会员价</Link>。数据 {dateText(META.fetchedAt)}取自 <a className="text-inline" href="https://epoch.ai/benchmarks" target="_blank" rel="noopener noreferrer">Epoch AI</a>、<a className="text-inline" href="https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset" target="_blank" rel="noopener noreferrer">Arena</a>、<a className="text-inline" href="https://github.com/vectara/hallucination-leaderboard" target="_blank" rel="noopener noreferrer">Vectara</a> 和 <a className="text-inline" href="https://models.dev" target="_blank" rel="noopener noreferrer">models.dev</a>，<Link className="text-inline" href="/models#metrics">每一项怎么读</Link>。</p></section>
  </div>;
}
