import type { CSSProperties, ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Chip } from "@/components/block";
import { getCatalog } from "@/lib/content";
import { MAKERS } from "@/lib/makers";
import { dateText, FETCHED, jobCost, joinNames, money } from "@/lib/arena";
import { anySheet } from "@/lib/all-boards";
import { MORE_TESTS, TEST_GROUPS } from "@/lib/arena-tests";
import { isBar } from "@/lib/boards";
import { isFree } from "@/lib/choose";
import type { Product } from "@/lib/domain";
import { rank } from "@/lib/metrics";
import { ALL } from "@/lib/models";
import { monthOf, shortName } from "@/lib/evidence-label";
import { choicesFor } from "@/lib/picks";
import { leadOf, USABLE } from "@/lib/rights";
import { isAway, productOf } from "@/lib/tools";
import { chosenSides, examStrips, pricedRow, priceStrip, sidesFrom, voteStrips, type Side } from "@/lib/versus";
import { hanzi } from "@/lib/words";
import { DataAge } from "@/components/data-age";
import { PageNav } from "@/components/page-nav";
import { MiniBoard } from "@/components/stage";
import { ToolMark } from "@/components/tool-mark";
import { StripRow, VersusBoard } from "@/components/versus-board";
import { BOARDS } from "../../../content/boards";
import { PICKS } from "../../../content/picks";
import "@/app/styles/versus.css";

export const dynamic = "force-dynamic";
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
/** 常被放在一起问的。名字写给人看，地址写给机器看。 */
const SETS: [string, string][] = [["Kimi、千问、豆包、DeepSeek", "kimi,qianwen,doubao,deepseek"], ["ChatGPT、Claude、Gemini", "chatgpt,claude,gemini"], ["Kimi 和 Claude", "kimi,claude"], ["千问和 ChatGPT", "qianwen,chatgpt"], ["豆包、元宝、文心一言", "doubao,yuanbao,baidu"], ["即梦、可灵、海螺", "jimeng,kling,hailuo"]];
async function load(searchParams: Props["searchParams"]) {
  const [catalog, query] = await Promise.all([getCatalog(), searchParams]), all = sidesFrom(catalog.products);
  return { catalog, all, sides: chosenSides(all, query) };
}
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const names = joinNames((await load(searchParams)).sides.map(item => item.name));
  return { title: `${names}，摆一起比`, description: `${names}在真人盲测里各排第几，考试考得怎么样，多少钱，什么时候选哪个。` };
}

/** 单篇测评先摆几张，剩下的收起来。 */
const FEW = 3;
/** 能用“能”或“不能”说清的条件。几家都一样的收成一句话，不一样的才进表。 */
const TRAITS: { label: string; yes: string; no: string; what: (product: Product) => boolean | null }[] = [
  { label: "国内直接能用", yes: "能", no: "不能", what: product => !isAway(product.name) },
  { label: "有免费版", yes: "有", no: "没有", what: product => isFree(product.pricing) },
  { label: "做出来的能商用", yes: "能", no: "协议不许", what: product => !product.commercial || product.commercial === "unread" || product.commercial === "unclear" ? null : USABLE.includes(product.commercial) },
];
export default async function VersusPage({ searchParams }: Props) {
  const { catalog, all, sides } = await load(searchParams), names = sides.map(item => item.name);
  const product = (side: Side) => catalog.products.find(item => item.id === side.product);
  // 常用的十一项里一项都碰不上面，就把分得更细的里面碰得上的提上来，别说成没得比。
  const usual = voteStrips(sides), spare = usual.some(item => item.marks.length > 1) ? [] : voteStrips(sides, MORE_TESTS.flatMap(test => anySheet(test.id) ?? [])).filter(item => item.marks.length > 1);
  const price = priceStrip(sides), votes = [...usual, ...spare], strips = [...votes, ...examStrips(sides), ...(price ? [price] : [])];
  // 分得更细的二十几项，收在一个折叠里，不算进“谁赢得多”，因为它们和上面的有重叠。
  const finer = TEST_GROUPS.map(group => ({ title: group.title, rows: voteStrips(sides, group.ids.filter(id => MORE_TESTS.some(test => test.id === id) && !spare.some(item => item.id === id)).flatMap(id => anySheet(id) ?? [])) })).filter(group => group.rows.length), finerCount = finer.reduce((count, group) => count + group.rows.length, 0);
  const lead = sides.flatMap(side => side.org && !side.only ? rank(ALL.filter(item => item.org === side.org && item.eci), "eci")[0]?.slug ?? [] : []);
  const known = sides.flatMap(side => product(side) ?? []), same = known.length === sides.length ? TRAITS.filter(item => known.every(one => item.what(one) === true)) : [], split = TRAITS.filter(item => !same.includes(item));
  const when = sides.map(side => ({ side, list: side.product ? choicesFor(PICKS, side.product) : [] })).filter(item => item.list.length);
  const facts: [string, (side: Side) => ReactNode][] = [
    ["做什么用", side => product(side)?.summary],
    ["多少钱", side => { const item = product(side); return item && <>{item.pricing}{item.pricingCheckedAt && <span className="quiet"><br />{dateText(item.pricingCheckedAt)}看的</span>}</>; }],
    ["接口价", side => { const row = pricedRow(side); return row ? <>{row.model}：读 100 万 token {money(row.price!.input)}，写 100 万 token {money(row.price!.output)}。一份活约 {money(jobCost(row.price!))}<span className="quiet"><br />{dateText(FETCHED)}取自 models.dev</span></> : "没查到官方报价"; }],
    ["一次能读多长", side => { const row = pricedRow(side); return row ? `约 ${Math.round(row.price!.context / 10000)} 万 token` : "没查到"; }],
    ["怎么用上", side => { const item = product(side); return item && `${item.setup}${item.region}。`; }],
    ["材料安全", side => product(side)?.privacy],
    ["能不能商用", side => { const item = product(side); return item && (item.rights ? <>{leadOf(item.commercial) && <><b>{leadOf(item.commercial)}</b>。</>}{item.rights}</> : <span className="none">协议还没核对</span>); }],
    ["能导出", side => { const item = product(side); return item && (item.exportFormats.join("、") || "还没核对"); }],
  ];
  const isSide = (name: string) => sides.some(side => side.product && productOf(name) === side.product);
  const small = PICKS.flatMap(pick => (BOARDS[pick.slug] ?? []).filter(isBar).filter(board => !board.jobs && new Set(board.rows.filter(row => isSide(row.name)).map(row => productOf(row.name))).size > 1).map(board => { const source = pick.evidence.find(item => item.id === board.evidence)!; return { slug: pick.slug, board, source: { name: shortName(source.name), month: monthOf(source.testedAt), grade: source.grade } }; }));
  const mini = ({ slug, board, source }: (typeof small)[number]) => <div key={`${slug}-${board.id}`} className="mini-hold" data-scene={slug}><MiniBoard board={board} source={source} focus={board.rows.filter(row => isSide(row.name)).map(row => row.name)} /></div>;
  return <div className="container list-page versus-page">
    <header className="page-top"><h1>摆一起比</h1></header>
    <PageNav who={names} items={[["scores", "谁强在哪"], ...(when.length ? [["when", "这些事选谁"] as [string, string]] : []), ["facts", "分数以外"], ...(small.length ? [["small", "单篇测评"] as [string, string]] : [])]} />
    <DataAge />
    <VersusBoard choices={all.map(({ key, name, home, unsure, tests }) => ({ key, name, home, unsure, tests }))} keys={sides.map(item => item.key)} strips={strips}>
      <nav className="versus-sets" aria-label="常被放在一起比的">{SETS.map(([name, keys]) => <Link key={keys} href={`/versus?t=${keys}`} aria-current={keys === sides.map(item => item.key).join(",") ? "page" : undefined}>{name}</Link>)}</nav>
    </VersusBoard>
    {finer.length > 0 && <details className="finer"><summary>再看 {finerCount} 项分得更细的盲测</summary>{finer.map(group => <section key={group.title} className="beam" aria-label={group.title}><header><p>{group.title}</p><p aria-hidden="true"><span>差</span><span>好</span></p></header>{group.rows.map(strip => <StripRow key={strip.id} strip={strip} />)}</section>)}</details>}
    {votes.length > 0 && <p className="arena-source is-plain">名次是和我们收的 {Object.keys(MAKERS).length} 家公司一起排的，每家只取分最高的型号。任何一项榜单的前四十名里有型号的公司，都收了。盲测来自 <a href="https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset" target="_blank" rel="noopener noreferrer">Arena 公开数据</a>，{dateText(FETCHED)}取的。<Link href="/method">分数怎么来的</Link></p>}
    {lead.length > 1 && <Link className="go" href={`/models?pin=${lead.join(",")}#side-by-side`}>把它们最强的型号摆在一起</Link>}

    {when.length > 0 && <section className="part" id="when" aria-labelledby="when-title"><header><h2 id="when-title">这些事，选谁</h2><p>按 13 件事一件一件核出来的。点开看为什么。</p></header><div className="versus-when">{when.map(({ side, list }) => <section key={side.key}><h3><ToolMark name={side.name} size={34} />{side.name}</h3><ul>{list.map(entry => <li key={`${entry.slug}-${entry.id}`}><Link href={`/picks/${entry.slug}?for=${entry.id}`}><Chip scene={entry.slug} size={18} /><span>{entry.label}<small>{entry.title}</small></span></Link></li>)}</ul></section>)}</div></section>}

    <section className="part" id="facts" aria-labelledby="facts-title"><header><h2 id="facts-title">分数以外</h2>{same.length > 0 && <p>{known.length === 2 ? "两" : hanzi(known.length)}家都一样：{same.map(item => item.label).join("、")}。</p>}</header>
      <div className="sheet-scroll" tabIndex={0} role="group" aria-label={`${names.join("、")}的条件，窄屏可以左右滑`}><table className="sheet" style={{ "--n": sides.length } as CSSProperties}>
        <thead><tr><td />{sides.map(side => <th scope="col" key={side.key}><ToolMark name={side.name} size={28} /><span><Link href={`/tools/${side.product ? product(side)!.slug : side.key}`}>{side.name}</Link></span></th>)}</tr></thead>
        <tbody>{split.map(({ label, what, yes, no }) => <tr key={label}><th scope="row">{label}</th>{sides.map(side => { const item = product(side), has = item ? what(item) : null; return <td key={side.key} data-name={side.name} data-has={has === null ? "unknown" : has ? "yes" : "no"}><b>{has === null ? "没核到" : has ? yes : no}</b></td>; })}</tr>)}
        {facts.map(([label, value]) => <tr key={label}><th scope="row">{label}</th>{sides.map(side => <td key={side.key} data-name={side.name}>{value(side) ?? <span className="none">工具库里还没收</span>}</td>)}</tr>)}</tbody>
      </table></div></section>

    {small.length > 0 && <section className="part" id="small" aria-labelledby="small-title"><header><h2 id="small-title">单篇测评里的同场分数</h2><p>题目更贴近具体的事，但多数是一个人打的分，只供参考。</p></header><div className="mini-boards">{small.slice(0, FEW).map(mini)}</div>{small.length > FEW && <details className="more-papers"><summary>再看 {small.length - FEW} 张</summary><div className="mini-boards">{small.slice(FEW).map(mini)}</div></details>}</section>}
  </div>;
}
