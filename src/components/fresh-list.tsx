import Link from "next/link";
import { MAKERS } from "@/lib/makers";
import type { Fresh } from "@/lib/fresh";
import { dateText } from "@/lib/arena";
import { money } from "@/lib/price";
import { ToolMark } from "./tool-mark";

const SHOW = 6;
function Row({ model, past, exam, cost, say }: Fresh) {
  return <li><time dateTime={model.released}>{dateText(model.released)}</time>
    <div><ToolMark name={MAKERS[model.org]?.name ?? model.product} size={34} /><h3><Link href={`/models/${model.slug}`}>{model.name}</Link></h3>{past && <small>上一代 <Link href={`/models/${past.slug}`}>{past.name}</Link></small>}</div>
    <dl><div data-turn={exam}><dt>综合考试</dt><dd>{past?.eci && model.eci && <s>{past.eci[0]}</s>}<b>{model.eci ? model.eci[0] : "没考"}</b></dd></div><div data-turn={cost === "down" ? "up" : cost === "up" ? "down" : cost}><dt>一份活</dt><dd>{past?.cost != null && model.cost !== null && cost !== "same" && <s>{money(past.cost)}</s>}<b>{model.cost !== null ? money(model.cost) : "没报价"}</b></dd></div></dl>
    <p>{say}</p></li>;
}
/** 这个月新出的型号。绿字是变好，灰字是没变或者还说不准。 */
export function FreshList({ list }: { list: Fresh[] }) {
  return <><ul className="fresh">{list.slice(0, SHOW).map(item => <Row key={item.model.slug} {...item} />)}</ul>
    {list.length > SHOW && <details className="fresh-more"><summary>再看 {list.length - SHOW} 款</summary><ul className="fresh">{list.slice(SHOW).map(item => <Row key={item.model.slug} {...item} />)}</ul></details>}</>;
}
