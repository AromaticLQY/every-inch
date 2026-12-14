import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getCatalog } from "@/lib/content";
import { duels, isBar, show, type BoardRow, type Duel } from "@/lib/boards";
import { monthOf, shortName } from "@/lib/evidence-label";
import { choicesFor } from "@/lib/picks";
import { inline, productOf } from "@/lib/tools";
import { ToolMark } from "@/components/tool-mark";
import { VersusPicker } from "@/components/versus-picker";
import { BOARDS } from "../../../content/boards";
import { PICKS } from "../../../content/picks";

export const dynamic = "force-dynamic";
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const single = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;
async function pair(searchParams: Props["searchParams"]) {
  const [catalog, query] = await Promise.all([getCatalog(), searchParams]);
  const find = (id: string | undefined) => catalog.products.find(item => item.id === id || item.slug === id);
  const asked = find(single(query.a)), a = asked ?? find("doubao") ?? catalog.products[0];
  const other = find(single(query.b)), b = other && other.id !== a.id ? other : catalog.products.find(item => item.id !== a.id && item.id === (a.id === "kimi" ? "doubao" : "kimi")) ?? catalog.products.find(item => item.id !== a.id)!;
  return { catalog, a, b };
}
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { a, b } = await pair(searchParams);
  return { title: `${a.name} 和 ${b.name}，摆一起比`, description: `${a.name} 和 ${b.name} 在同一场测评里各拿了多少分，多少钱，什么时候选哪个。` };
}
export default async function VersusPage({ searchParams }: Props) {
  const { catalog, a, b } = await pair(searchParams);
  const list = duels(PICKS, BOARDS, a.id, b.id), wins = (side: "a" | "b" | null) => list.filter(item => item.better === side).length;
  const groups = PICKS.flatMap(pick => { const items = list.filter(item => item.slug === pick.slug); return items.length ? [{ pick, items }] : []; });
  const choices = catalog.products.map(item => ({ id: item.id, name: item.name, boards: Object.values(BOARDS).flat().filter(board => isBar(board) && board.rows.some(row => productOf(row.name) === item.id)).length })).sort((x, y) => y.boards - x.boards || x.name.localeCompare(y.name, "zh-CN"));
  const source = (item: Duel) => { const found = PICKS.find(pick => pick.slug === item.slug)!.evidence.find(entry => entry.id === item.evidence)!; return `${shortName(found.name)}，${monthOf(found.testedAt)}`; };
  const tie = wins(null), gap = (name: string) => inline(name).trimStart(), only = list.length === 1 ? list[0].better : undefined, sum = only !== undefined ? `只同场测过 1 项，${only ? `${gap(only === "a" ? a.name : b.name)}更好` : "打平"}。` : `${list.length} 项同场测评：${gap(a.name)}更好的 ${wins("a")} 项，${gap(b.name)}更好的 ${wins("b")} 项${tie ? `，${tie} 项打平` : ""}。`;
  const which = (row: BoardRow, product: string) => row.sub ?? (row.name === product ? "" : row.name);
  const bar = (item: Duel, row: BoardRow, lit: boolean) => <div data-lit={lit || undefined}><i style={{ "--h": Math.max(row.value / item.board.max, .015) } as CSSProperties} aria-hidden="true" /><b>{show(row, item.board)}</b></div>;
  const facts: [string, (product: typeof a) => React.ReactNode][] = [
    ["做什么用", item => item.summary],
    ["多少钱", item => <>{item.pricing}{item.pricingCheckedAt && <span className="quiet"><br />{Number(item.pricingCheckedAt.slice(5, 7))} 月 {Number(item.pricingCheckedAt.slice(8, 10))} 日看的</span>}</>],
    ["怎么用上", item => `${item.setup}${item.region}。`],
    ["材料安全", item => item.privacy],
    ["能导出", item => item.exportFormats.join("、") || "还没核对"],
    ["什么时候选它", item => { const when = choicesFor(PICKS, item.id); return when.length ? <ul>{when.map(entry => <li key={`${entry.slug}-${entry.id}`}><Link href={`/picks/${entry.slug}?for=${entry.id}`}><i className="scene-dot" data-scene={entry.slug} aria-hidden="true" />{entry.label}</Link></li>)}</ul> : "场景结论里还没有选到它。"; }],
  ];
  return <div className="container list-page">
    <header className="page-top"><h1>两个摆一起比</h1><p className="page-lead">只比它们在同一场测评里的分数。不同测评的分，加不到一起。</p></header>
    <VersusPicker choices={choices} a={a.id} b={b.id} />
    {list.length ? <><p className="versus-sum">{sum}</p><p>亮的那边更好，两边都亮是打平。{list.length < 4 ? "分数太少，不够分出高下，多看下面几行。" : "项数多不等于更适合你，先看你要做的那件事。"}</p>
      <div className="duels">{groups.map(({ pick, items }) => <section key={pick.slug} data-scene={pick.slug}><h2><Link href={`/picks/${pick.slug}`}>{pick.title}</Link></h2><ul>{items.map(item => <li key={item.board.id}>{bar(item, item.a, item.better !== "b")}<p>{item.board.label}{item.board.lower && "，越短越好"}<small>{source(item)}</small>{(which(item.a, a.name) || which(item.b, b.name)) && <small>{[which(item.a, a.name) || a.name, which(item.b, b.name) || b.name].join(" 对 ")}</small>}</p>{bar(item, item.b, item.better !== "a")}</li>)}</ul></section>)}</div></>
      : <p className="versus-sum">没找到哪场测评同时测过这两个。下面只能比基本资料。</p>}
    <section className="part" aria-labelledby="sides-title"><header><h2 id="sides-title">分数以外，还要看这些</h2></header><div className="sheet-panel"><table className="sides"><thead><tr><td />{[a, b].map(item => <th scope="col" key={item.id}><ToolMark name={item.name} size={28} /><Link href={`/tools/${item.slug}`}>{item.name}</Link></th>)}</tr></thead>
      <tbody>{facts.map(([label, value]) => <tr key={label}><th scope="row">{label}</th>{[a, b].map(item => <td key={item.id} data-name={item.name}>{value(item)}</td>)}</tr>)}</tbody></table></div></section>
    <div className="page-end"><p>想拿自己的材料试？</p><Link className="go" href="/compare">拿同一套题比两个</Link></div>
  </div>;
}
