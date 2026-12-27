import { Fragment, type CSSProperties, type ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getCatalog } from "@/lib/content";
import { bestOfEach, dateText, FETCHED, glue, jobCost, joinNames, money, placeText, scale } from "@/lib/arena";
import { anySheet } from "@/lib/all-boards";
import { MORE_TESTS, TEST_GROUPS } from "@/lib/arena-tests";
import { isBar } from "@/lib/boards";
import { rank, show, valueOf, type MetricId } from "@/lib/metrics";
import { ALL } from "@/lib/models";
import { monthOf, shortName } from "@/lib/evidence-label";
import { choicesFor } from "@/lib/picks";
import { leadOf } from "@/lib/rights";
import { productOf } from "@/lib/tools";
import { chosenSides, rounds, sidesFrom, tally, type Round, type Side } from "@/lib/versus";
import { DataAge } from "@/components/data-age";
import { MiniBoard } from "@/components/stage";
import { ToolMark } from "@/components/tool-mark";
import { VersusPicker } from "@/components/versus-picker";
import { BOARDS } from "../../../content/boards";
import { PICKS } from "../../../content/picks";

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

/** 一格成绩：名次、分数，还有它在整条尺子上的位置。 */
function Score({ round, index, name }: { round: Round; index: number; name: string }) {
  const { row, best } = round.cells[index], { min, max } = scale(bestOfEach(round.sheet.entries)), at = (value: number) => `${(value - min) / (max - min) * 100}%`;
  if (!row) return <p className="none">没上榜</p>;
  return <div className="score" data-best={best || undefined} data-home={row.home || undefined}>
    <p><b>第 {placeText(row)}</b><span>{Math.round(row.score)} 分 <small>±{Math.round((row.high - row.low) / 2)}</small></span></p>
    <div className="score-line" aria-hidden="true"><u style={{ left: at(row.low), width: `calc(${at(row.high)} - ${at(row.low)})` } as CSSProperties} /><em style={{ left: at(row.score) }} /></div>
    <small title={row.model}>{row.product === name ? row.model : `${row.product}：${row.model}`}</small>
  </div>;
}

export default async function VersusPage({ searchParams }: Props) {
  const { catalog, all, sides } = await load(searchParams), list = rounds(sides), sum = tally(sides, list), leaders = [...sum.sides].sort((a, b) => b.alone - a.alone || b.tied - a.tied);
  const product = (side: Side) => catalog.products.find(item => item.id === side.product), names = sides.map(item => item.name);
  const best = (side: Side) => { const rows = list.filter(item => item.sheet.test.medium === "text").map(item => item.cells[sides.indexOf(side)].row).filter(row => row?.price); return rows[0] ?? null; };
  const text = list.filter(item => item.sheet.test.medium === "text"), media = list.filter(item => item.sheet.test.medium !== "text");
  // 分得更细的二十几项，收在一个折叠里，不算进“谁赢得多”，因为它们和上面的有重叠。
  const finer = TEST_GROUPS.map(group => ({ title: group.title, rows: rounds(sides, group.ids.filter(id => MORE_TESTS.some(test => test.id === id)).flatMap(id => anySheet(id) ?? [])) })).filter(group => group.rows.length), finerCount = finer.reduce((count, group) => count + group.rows.length, 0);
  const models = sides.map(side => side.org && !side.only ? ALL.filter(item => item.org === side.org) : []), top = (id: MetricId, side: Side) => { const [first] = rank(models[sides.indexOf(side)].filter(item => valueOf(item, id) !== null), id); return first ? <><b>{show(id, valueOf(first, id))}</b><span className="quiet"><br /><Link href={`/models/${first.slug}`}>{first.name}</Link></span></> : <span className="none">没测过</span>; };
  const exams: [string, string, MetricId][] = [["综合考试", "几十套公开考试合成一个分", "eci"], ["冷知识", "不许上网，答对几成", "facts"], ["写整个程序", "照着现成程序从头写，测试全过才算", "code"], ["编造率", "写摘要时编出原文没有的话，越低越好", "madeUp"]];
  const lead = models.flatMap(list => rank(list.filter(item => item.eci), "eci")[0]?.slug ?? []);
  const facts: [string, (side: Side) => ReactNode][] = [
    ["做什么用", side => product(side)?.summary],
    ["多少钱", side => { const item = product(side); return item && <>{item.pricing}{item.pricingCheckedAt && <span className="quiet"><br />{dateText(item.pricingCheckedAt)}看的</span>}</>; }],
    ["接口价", side => { const row = best(side); return row ? <>{row.model}：读 100 万 token {money(row.price!.input)}，写 100 万 token {money(row.price!.output)}。一份活约 {money(jobCost(row.price!))}<span className="quiet"><br />{dateText(FETCHED)}取自 models.dev</span></> : "没查到官方报价"; }],
    ["一次能读多长", side => { const row = best(side); return row ? `约 ${Math.round(row.price!.context / 10000)} 万 token` : "没查到"; }],
    ["怎么用上", side => { const item = product(side); return item && `${item.setup}${item.region}。`; }],
    ["材料安全", side => product(side)?.privacy],
    ["能不能商用", side => { const item = product(side); return item && (item.rights ? <>{leadOf(item.commercial) && <><b>{leadOf(item.commercial)}</b>。</>}{item.rights}</> : <span className="none">协议还没核对</span>); }],
    ["能导出", side => { const item = product(side); return item && (item.exportFormats.join("、") || "还没核对"); }],
    ["什么时候选它", side => { const when = side.product ? choicesFor(PICKS, side.product) : []; return when.length ? <ul>{when.map(entry => <li key={`${entry.slug}-${entry.id}`}><Link href={`/picks/${entry.slug}?for=${entry.id}`}><i className="scene-dot" data-scene={entry.slug} aria-hidden="true" />{entry.label}</Link></li>)}</ul> : "场景结论里还没有选到它。"; }],
  ];
  const isSide = (name: string) => sides.some(side => side.product && productOf(name) === side.product);
  const small = PICKS.flatMap(pick => (BOARDS[pick.slug] ?? []).filter(isBar).filter(board => !board.jobs && new Set(board.rows.filter(row => isSide(row.name)).map(row => productOf(row.name))).size > 1).map(board => { const source = pick.evidence.find(item => item.id === board.evidence)!; return { slug: pick.slug, board, source: { name: shortName(source.name), month: monthOf(source.testedAt), grade: source.grade } }; }));
  const say = !sum.shared ? "没有哪项盲测同时测过它们" : sum.shared < 3 ? `能比的只有 ${sum.shared} 项，先别下结论` : sum.sides.every(item => item.alone === 0 && item.tied === leaders[0].tied) ? "分不出高下" : leaders[0].alone === leaders[1].alone && leaders[0].tied === leaders[1].tied ? "各有所长，看你做哪件事" : `${glue(leaders[0].side.name, "赢得最多")}`;
  const rows = (label: string, items: Round[]) => items.length > 0 && <tbody><tr className="sheet-group"><th colSpan={sides.length + 1} scope="colgroup">{label}</th></tr>{items.map(round => <tr key={round.sheet.test.id}><th scope="row"><Link href={`/?test=${round.sheet.test.id}`}>{round.sheet.test.label}</Link><small>{round.sheet.test.asks}</small></th>{sides.map((side, index) => <td key={side.key} data-name={side.name} data-best={round.cells[index].best || undefined}><Score round={round} index={index} name={side.name} /></td>)}</tr>)}</tbody>;
  return <div className="container list-page">
    <header className="page-top"><h1>摆一起比</h1><p className="page-lead">最多放四款。先看真人盲测里谁更行，再看价钱和使用条件。</p></header>
    <DataAge />
    <VersusPicker choices={all.map(({ key, name, home, tests }) => ({ key, name, home, tests }))} keys={sides.map(item => item.key)} />
    <nav className="versus-sets" aria-label="常被放在一起比的">{SETS.map(([name, keys]) => <Link key={keys} href={`/versus?t=${keys}`} aria-current={keys === sides.map(item => item.key).join(",") ? "page" : undefined}>{name}</Link>)}</nav>

    <section className="versus-sum" aria-labelledby="sum-title"><h2 id="sum-title">{say}</h2>
      {sum.shared > 0 && <ul>{sum.sides.map(item => <li key={item.side.key}><ToolMark name={item.side.name} size={26} /><b>{item.side.name}</b><span>{item.alone ? `${item.alone} 项单独最好` : ""}{item.alone && item.tied ? "，" : ""}{item.tied ? `${item.tied} 项并列最好` : ""}{!item.alone && !item.tied ? "没有领先的项目" : ""}</span></li>)}</ul>}
      {sum.shared > 0 && <p className="quiet">{sum.shared} 项盲测里至少有两家上榜。误差范围碰到一起就算并列。赢的项数多，不等于更适合你，先看你要做的那一行。</p>}
    </section>

    <div className="sheet-scroll" tabIndex={0} role="group" aria-label={`${names.join("、")}的对比表，窄屏可以左右滑`}><table className="sheet" style={{ "--n": sides.length } as CSSProperties}>
      <thead><tr><td />{sides.map(side => <th scope="col" key={side.key}><ToolMark name={side.name} size={28} /><span><Link href={`/tools/${side.product ? product(side)!.slug : side.key}`}>{side.name}</Link>{!side.home && <small>国外</small>}</span></th>)}</tr></thead>
      {rows("文字类的活", text)}{rows("图和视频", media)}
      {models.some(list => list.length) && <tbody><tr className="sheet-group"><th colSpan={sides.length + 1} scope="colgroup">考试和编造率，各取它家最好的型号</th></tr>{exams.map(([label, asks, id]) => <tr key={label}><th scope="row">{label}<small>{asks}</small></th>{sides.map(side => <td key={side.key} data-name={side.name}>{top(id, side)}</td>)}</tr>)}</tbody>}
      <tbody><tr className="sheet-group"><th colSpan={sides.length + 1} scope="colgroup">分数以外</th></tr>{facts.map(([label, value]) => <tr key={label}><th scope="row">{label}</th>{sides.map(side => <td key={side.key} data-name={side.name}>{value(side) ?? <span className="none">工具库里还没收</span>}</td>)}</tr>)}</tbody>
    </table></div>
    <p className="arena-source is-plain">名次是和榜上所有公司一起排的，每家只取分最高的型号。数据来自 <a href="https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset" target="_blank" rel="noopener noreferrer">Arena 公开数据</a>，{dateText(FETCHED)}取的。<Link href="/method">分数怎么来的</Link></p>
    {lead.length > 1 && <Link className="go" href={`/models?pin=${lead.join(",")}#side-by-side`}>把它们最强的型号摆在一起</Link>}
    {finer.length > 0 && <details className="finer"><summary>再看 {finerCount} 项分得更细的盲测</summary><div className="sheet-scroll" tabIndex={0} role="group" aria-label="更细的盲测，窄屏可以左右滑"><table className="sheet" style={{ "--n": sides.length } as CSSProperties}><thead><tr><td />{sides.map(side => <th scope="col" key={side.key}><ToolMark name={side.name} size={28} /><span>{side.name}</span></th>)}</tr></thead>{finer.map(group => <Fragment key={group.title}>{rows(group.title, group.rows)}</Fragment>)}</table></div></details>}

    {small.length > 0 && <section className="part" aria-labelledby="small-title"><header><h2 id="small-title">单篇测评里的同场分数</h2><p>题目更贴近具体的事，但多数是一个人打的分，只供参考。</p></header><div className="mini-boards">{small.map(({ slug, board, source }) => <div key={`${slug}-${board.id}`} className="mini-hold" data-scene={slug}><MiniBoard board={board} source={source} focus={board.rows.filter(row => isSide(row.name)).map(row => row.name)} /></div>)}</div></section>}
  </div>;
}
