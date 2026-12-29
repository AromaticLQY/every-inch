import Link from "next/link";
import { dateText, jobCost, joinNames, keyOf, money, PART_OF, placeText, round2, scale } from "@/lib/arena";
import { monthText } from "@/lib/dates";
import { hasPast, profile, profileLine, worth, type Point, type Result } from "@/lib/history";
import { MAKERS } from "@/lib/makers";
import { inline } from "@/lib/tools";
import { ToolMark } from "./tool-mark";

/** 同一项里的所有家都画成灰点，它自己画成彩色大点，一眼看出在前面还是后面。 */
function Strip({ result }: { result: Result }) {
  const { min, max } = scale(result.rows), at = (value: number) => `${round2((value - min) / (max - min) * 100)}%`, { row, rows } = result;
  return <div className="strip" data-home={row.home || undefined} data-unsure={row.unsure} role="img" aria-label={`${rows.length} 家里第 ${placeText(row)}，第一名是${rows[0].product}`}>
    {rows.filter(item => item.org !== row.org).map(item => <i key={item.org} title={`${item.product}，${Math.round(item.score)} 分`} style={{ left: at(item.score) }} />)}
    <u style={{ left: at(row.low), right: `${round2((max - row.high) / (max - min) * 100)}%` }} /><em title={`${row.product}，${Math.round(row.score)} 分`} style={{ left: at(row.score) }} />
  </div>;
}

const W = 132, H = 40, LOW = 0, HIGH = 80;
/** 一年走势。纵轴固定，几行放在一起也能比。虚线是 50，线上面就是它领先。 */
export function Spark({ points, label, wide = W, tall = H }: { points: Point[]; label: string; wide?: number; tall?: number }) {
  const x = (index: number) => round2(4 + index / Math.max(1, points.length - 1) * (wide - 8)), y = (value: number) => round2(tall - 4 - (Math.min(HIGH, Math.max(LOW, value)) - LOW) / (HIGH - LOW) * (tall - 8));
  const runs: string[][] = [[]];
  points.forEach((point, index) => { if (point.value === null) runs.push([]); else runs.at(-1)!.push(`${x(index)},${y(point.value)}`); });
  const known = points.map((point, index) => ({ ...point, index })).filter(point => point.value !== null), last = known.at(-1);
  if (!last) return null;
  return <svg className="spark" viewBox={`0 0 ${wide} ${tall}`} role="img" aria-label={label}>
    <line className="half" x1="0" x2={wide} y1={y(50)} y2={y(50)} />
    {runs.filter(run => run.length > 1).map(run => <polyline key={run[0]} points={run.join(" ")} />)}
    <circle cx={x(last.index)} cy={y(last.value!)} r="3.5" />
  </svg>;
}
const trend = (points: Point[]) => { const known = points.filter(point => point.value !== null); return known.length < 2 ? null : { from: known[0], to: known.at(-1)!, since: known.length }; };

/** 工具页的成绩单：十一项里行在哪、一年里是涨是跌、贵不贵。 */
export function Profile({ org, name, only }: { org: string; name: string; only?: string }) {
  const results = profile(org, only), home = results.some(item => item.home), price = worth(results), newest = results.map(item => item.sheet.date).sort().at(-1);
  const parts = only ? [] : Object.entries(PART_OF).filter(([, part]) => part.org === org).map(([key, part]) => ({ key, name: part.name, tests: profile(org, part.name).map(item => item.sheet.test.label) }));
  if (!results.length) return null;
  return <section className="part" id="profile" aria-labelledby="profile-title">
    <header><h2 id="profile-title">放到盲测里，它行在哪</h2><p>{profileLine(results)}{parts.map(part => <span key={part.key}>{joinNames(part.tests)}的成绩，记在<Link className="ref" href={`/tools/${part.key}`}>{part.name}</Link>名下。</span>)}</p></header>
    <div className="profile" data-home={home || undefined}><table role="table">
      <caption className="sr-only">{name}在每项盲测里的名次、位置和一年走势</caption>
      <thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">项目</th><th role="columnheader" scope="col">名次</th><th role="columnheader" scope="col">和别家比</th><th role="columnheader" scope="col">一年走势</th><th role="columnheader" scope="col">盲选被选中</th></tr></thead>
      <tbody role="rowgroup">{results.map(result => { const change = trend(result.trail); return <tr key={result.sheet.test.id} role="row" data-top={result.row.top || undefined}>
        <th role="rowheader" scope="row"><Link href={`/?test=${result.sheet.test.id}`}>{result.sheet.test.label}</Link><small>{result.row.product === name ? result.row.model : `${result.row.product}：${result.row.model}`}</small></th>
        <td role="cell" className="profile-place"><b>第 {placeText(result.row)}</b><small>{result.rows.length} 家{result.home && `，国内第 ${result.home}`}</small></td>
        <td role="cell" className="profile-strip"><Strip result={result} /></td>
        <td role="cell" className="profile-trail">{change ? <Spark points={result.trail} label={`${monthText(change.from.date)}是 ${change.from.value} 次，${monthText(change.to.date)}是 ${change.to.value} 次`} /> : <span className="none">{result.sheet.test.how === "usage" ? "不是投票，没有走势" : hasPast(result.sheet) ? "刚上榜" : "往期没有存"}</span>}</td>
        <td role="cell" className="profile-share">{result.share === null ? <span className="none">—</span> : <><b>{result.share}</b><small> 次</small>{change && Math.abs(change.to.value! - change.from.value!) >= 4 && <em data-up={change.to.value! > change.from.value! || undefined}>{change.to.value! > change.from.value! ? "涨" : "降"}了 {Math.abs(change.to.value! - change.from.value!)}</em>}</>}</td>
      </tr>; })}</tbody></table>
      <p className="arena-source">彩色的点是{inline(name).trimEnd()}，灰点是别家，越靠右分越高。“盲选被选中”是和除它以外最强的那家放在一起，一百次里大约选它几次，走势图里的虚线是 50 次，也就是平手。数据来自 <a href="https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset" target="_blank" rel="noopener noreferrer">Arena 公开数据</a>，最新一期 {newest && dateText(newest)}。<Link href="/method">分数怎么来的</Link></p>
    </div>
    {price && <div className="worth"><h3>花这个钱值不值</h3><p>读 100 万 token、写 10 万 token，{price.row.model} 的接口价约 <b>{money(price.cost)}</b>，{price.sheet.test.label}上有报价的 {price.of} 家里，从便宜往贵排第 {price.rank}。{price.cheaper.length ? "分和它差不多或更高、又便宜得多的有：" : "分不比它低的里面，没有便宜得多的。"}</p>
      {price.cheaper.length > 0 && <ul>{price.cheaper.map(item => <li key={item.row.org}><Link href={`/versus?t=${keyOf(org)},${keyOf(item.row.org)}`}><ToolMark name={item.row.product} size={24} /><b>{item.row.product}</b><span>{item.row.model}，{money(jobCost(item.row.price!))}</span></Link></li>)}</ul>}
      <p className="quiet">这是给开发者的接口价。手机和网页上用，付的是会员费，多数有免费额度。</p></div>}
  </section>;
}
/** 和第一名分不出高下的，或者国内第一梯队的。 */
export const bestAt = (results: Result[]): Result[] => results.filter(item => item.row.top || (item.home && /^1(–|$)/.test(item.home)));
const placeOf = (item: Result) => item.row.top || !item.home ? `第 ${placeText(item.row)}` : `国内第 ${item.home}`;
/** 它靠前的几项，用得上的是哪几件事。 */
export function scenesOf(org: string, picks: { slug: string; title: string }[]): { slug: string; title: string; why: string }[] {
  const results = profile(org), list = bestAt(results);
  return picks.flatMap(pick => { const found = (list.length ? list : results.slice(0, 1)).filter(item => item.sheet.test.scenes.includes(pick.slug)); return found.length ? [{ slug: pick.slug, title: pick.title, why: found.slice(0, 3).map(item => `${item.sheet.test.label} ${placeOf(item)}`).join("，") }] : []; });
}
/** 一行小字：它在哪几项最靠前。给工具库的列表用。 */
export function Strengths({ org, only }: { org: string; only?: string }) {
  const every = profile(org, only), front = bestAt(every), list = (front.length ? front : every).slice(0, front.length ? 4 : 1);
  if (!list.length) return null;
  return <p className="strengths"><span>{front.length ? "盲测里靠前的" : `上了 ${every.length} 项，最靠前的`}</span>{list.map(item => <Link key={item.sheet.test.id} href={`/?test=${item.sheet.test.id}`} data-top={item.row.top || undefined}>{item.sheet.test.label}<b>{placeOf(item)}</b></Link>)}</p>;
}
/** 榜上的几家，一行一个。画图、做视频另有名字的，一起写出来。 */
export function MakerRows({ orgs }: { orgs: string[] }) {
  return <ul className="rest-tools">{orgs.map(org => { const maker = MAKERS[org], also = [...new Set([maker.image, maker.video])].filter(name => name && name !== maker.name); return <li key={org}><ToolMark name={maker.name} size={34} /><div><h3><Link href={`/tools/${keyOf(org)}`}>{maker.name}</Link>{(also.length > 0 || !maker.home) && <small>{[...also, ...(maker.home ? [] : [maker.unsure ? "国内能不能直接用没核到" : "国外"])].join("，")}</small>}</h3><Strengths org={org} /></div></li>; })}</ul>;
}
