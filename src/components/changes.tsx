import Link from "next/link";
import { dateText, glue, keyOf, SHEETS } from "@/lib/arena";
import type { Verdict } from "@/lib/cross-check";
import type { Change, Gap, Move } from "@/lib/history";
import { Spark } from "./profile";
import { ToolMark } from "./tool-mark";

const month = (date: string) => `${Number(date.slice(5, 7))} 月`;
/** 国内最好的那款，离国外最好的还差多少。十张小图，同一把尺子。 */
export function GapWall({ gaps }: { gaps: Gap[] }) {
  return <>
    <ul className="gap-wall">{gaps.map(item => <li key={item.sheet.test.id}><Link href={`/?test=${item.sheet.test.id}`}>
      <h3>{item.sheet.test.label}</h3><p className="gap-now"><b>{item.last}</b><span>{item.last === item.first ? `和${item.year ? "一年前" : ` ${month(item.points[0].date)}`}一样` : `${item.last > item.first ? "↑" : "↓"} ${item.year ? "一年前" : `${month(item.points[0].date)}时`} ${item.first}`}</span></p>
      <Spark points={item.points} wide={200} tall={64} label={`${month(item.points[0].date)}是 ${item.first}，现在是 ${item.last}`} />
      <p className="gap-who">{glue(item.home, "对", item.away)}</p>
    </Link></li>)}</ul>
    <p className="quiet gap-note">每个数是：国内最好的那款和国外最好的放在一起盲选，一百次里大约选国内几次。虚线是 50，打平。每月取一期，差 3 次以内多半是误差。</p>
  </>;
}

const KIND: Record<Move["kind"], string> = { first: "榜首有变", home: "国内榜首有变", up: "往上走", new: "新上榜", down: "往下掉" };
/** 一条变化：谁，从哪到哪。 */
function MoveRow({ move }: { move: Move }) { return <li data-kind={move.kind}><ToolMark name={move.product} size={26} /><div><b><Link href={`/tools/${keyOf(move.org, move.product)}`}>{move.product}</Link></b> {move.text}<small>{move.model}</small></div><span>{KIND[move.kind]}</span></li>; }
export function ChangeList({ changes, scenes }: { changes: Change[]; scenes: { slug: string; title: string }[] }) {
  const moved = changes.filter(item => item.moves.length), still = changes.filter(item => !item.moves.length);
  return <>
    {moved.length > 0 && <ul className="changes">{moved.map(({ sheet, since, moves }) => { const about = scenes.filter(scene => sheet.test.scenes.includes(scene.slug)); return <li key={sheet.test.id}>
      <div><h3><Link href={`/?test=${sheet.test.id}`}>{sheet.test.label}</Link></h3><p>{dateText(since)}到 {dateText(sheet.date)}</p>{about.length > 0 && <p>影响：{about.map((scene, index) => <span key={scene.slug}>{index > 0 && "、"}<Link href={`/picks/${scene.slug}`}>{scene.title}</Link></span>)}</p>}</div>
      <div><ul>{moves.slice(0, 5).map(move => <MoveRow key={move.org} move={move} />)}</ul>{moves.length > 5 && <details><summary>还有 {moves.length - 5} 家</summary><ul>{moves.slice(5).map(move => <MoveRow key={move.org} move={move} />)}</ul></details>}</div>
    </li>; })}</ul>}
    {still.length > 0 && <p className="quiet">没有明显变化的：{still.map(item => item.sheet.test.label).join("、")}。误差碰在一起的小起落，没有列出来。</p>}
  </>;
}
/** 首页只放最要紧的几条，每项最多一条。 */
export function TopMoves({ changes, most = 4 }: { changes: Change[]; most?: number }) {
  const order = ["first", "home", "up", "new", "down"], list = changes.flatMap(item => item.moves[0] ? [{ sheet: item.sheet, move: item.moves[0] }] : []).sort((a, b) => order.indexOf(a.move.kind) - order.indexOf(b.move.kind) || SHEETS.indexOf(a.sheet) - SHEETS.indexOf(b.sheet)).slice(0, most);
  return <ul className="top-moves">{list.map(({ sheet, move }) => <li key={sheet.test.id}><Link href={`/?test=${sheet.test.id}`}><ToolMark name={move.product} size={28} /><span><small>{sheet.test.label}</small><b>{move.product}</b>{move.text}</span></Link></li>)}</ul>;
}

/** 站里的推荐和盲测还对不对得上。翻了的放最前面，没翻的也给个总数。 */
export function VerdictList({ verdicts }: { verdicts: Verdict[] }) {
  const flipped = verdicts.filter(item => item.then !== "none" && item.now !== item.then), behind = verdicts.filter(item => item.now === "behind" && !flipped.includes(item)), holds = verdicts.filter(item => item.now === "holds").length, none = verdicts.filter(item => item.now === "none").length;
  const row = (item: Verdict) => <li key={`${item.slug}-${item.id}`}><Link href={`/picks/${item.slug}?for=${item.id}`}><ToolMark name={item.pick} size={26} /><div><h3>{item.scene}，{item.label}</h3><p>{item.then !== "none" && item.now !== item.then ? glue(item.pick, item.now === "holds" ? "回到了第一梯队，可以放心用。" : item.now === "behind" ? "上个月还在第一梯队，这个月不在了。" : "这个月不在榜上了。") : ""}{item.now === "behind" && item.check.say}</p></div></Link></li>;
  return <div className="verdicts">
    <p className="verdict-sum">{verdicts.length} 条推荐里，<b>{holds}</b> 条在盲测里站得住，<b>{behind.length + flipped.filter(item => item.now === "behind").length}</b> 条底子不是最好的，<b>{none}</b> 条没法对照。{flipped.length ? `这个月有 ${flipped.length} 条翻了。` : "这个月没有一条翻转。"}</p>
    {flipped.length > 0 && <><h3>这个月翻了的</h3><ul>{flipped.map(row)}</ul></>}
    {behind.length > 0 && <details><summary>看底子不是最好的 {behind.length} 条</summary><p className="quiet">推荐它们，是因为单篇测评里它在这件具体的事上更快、更顺手。材料要紧就两边都跑一遍。</p><ul>{behind.map(row)}</ul></details>}
  </div>;
}
