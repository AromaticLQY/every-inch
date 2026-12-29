import { dateText } from "@/lib/arena";
import { adviceOf, holdLine, turnLine, type Camp, type Cell, type Steady } from "@/lib/steady";
import { glue } from "@/lib/words";
import { ToolMark } from "./tool-mark";
import "@/app/styles/steady.css";

const SAY: Record<Cell, string> = { first: "分最高", tied: "和第一分不出高下", behind: "落在后面", none: "没上榜" };
const month = (date: string) => Number(date.slice(5, 7));
/** 一家一行，一期一格。实心是那期分最高，浅色是和第一分不出高下，空的是落在后面。 */
function Rows({ side, dates, home }: { side: Camp; dates: string[]; home: boolean }) {
  const shown = side.rows.slice(0, 6), rest = side.rows.slice(6);
  return <tbody data-from={home ? "home" : "away"}>
    <tr className="steady-side"><th colSpan={dates.length + 2} scope="rowgroup">{home ? "国内的" : "国外的"}</th></tr>
    {shown.map(item => <tr key={item.org}><th scope="row"><ToolMark name={item.product} size={24} /><span>{item.product}</span></th>{item.cells.map((cell, at) => <td key={dates[at]} data-cell={cell}><span className="sr-only">{SAY[cell]}</span></td>)}<td className="steady-sum"><b>{item.held}</b><span className="sr-only">期在第一梯队</span></td></tr>)}
    {rest.length > 0 && <tr className="steady-rest"><td colSpan={dates.length + 2}>{glue("还有", rest.map(item => `${item.product} ${item.held} 期`).join("、"))}</td></tr>}
  </tbody>;
}
export function SteadyTable({ item, home = true }: { item: Steady; /** 国内的放前面。 */ home?: boolean }) {
  const sides = [true, false].sort((a, b) => Number(b === home) - Number(a === home)).filter(side => (side ? item.home : item.away).rows.length);
  return <div className="steady-scroll"><table className="steady-table" style={{ "--n": item.dates.length } as React.CSSProperties}>
    <caption className="sr-only">{item.sheet.test.label}，{dateText(item.dates[0])}到 {dateText(item.dates.at(-1)!)}，每月一期，谁在第一梯队</caption>
    <thead><tr><td />{item.dates.map(date => <th key={date} scope="col"><span className="sr-only">{date.slice(0, 4)} 年</span>{month(date)}<span className="steady-unit"> 月</span></th>)}<th scope="col">几期</th></tr></thead>
    {sides.map(side => <Rows key={String(side)} side={side ? item.home : item.away} dates={item.dates} home={side} />)}
  </table></div>;
}
/** 场景页的一节：这个答案能管多久。头一项全摊开，其余的先给一句话。 */
export function SteadyPart({ items }: { items: Steady[] }) {
  const [first, ...more] = items, side = first.home.rows.length ? first.home : first.away, home = side === first.home;
  return <section id="steady" className="part steady" aria-labelledby="steady-title">
    <header><h2 id="steady-title">{turnLine(first, home).split(/(?<=，)/).map(text => <span key={text}>{text}</span>)}</h2><p>{holdLine(side)}。{adviceOf(side)}</p></header>
    <p className="steady-key"><b>{first.sheet.test.label}</b><span data-cell="first">当期分最高</span><span data-cell="tied">和第一分不出高下</span><span data-cell="behind">落在后面</span></p>
    <SteadyTable item={first} />
    <p className="arena-source is-plain">每月取最后一期，中间换过的没算。看的是各家当时最好的那款，国内和国外分开排。数据来自 Arena。</p>
    {more.map(item => <details key={item.sheet.test.id} className="steady-more"><summary><b>{item.sheet.test.label}</b><span>{turnLine(item, item.home.rows.length > 0)}</span></summary><p>{holdLine(item.home.rows.length ? item.home : item.away)}。</p><SteadyTable item={item} /></details>)}
  </section>;
}
