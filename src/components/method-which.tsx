import Link from "next/link";
import type { MethodPick } from "@/lib/method-picks";
import { Combo } from "./kit";
import { ToolMark } from "./tool-mark";

const Names = ({ names }: { names: string[] }) => names.map(name => <b key={name}><ToolMark name={name} size={22} />{name}</b>);

/** 页头一行：这件事先试谁。点“凭什么”看分工和出处。 */
export function TryFirst({ pick }: { pick: MethodPick }) {
  return <p className="try-first"><span>先试<Names names={pick.home.slice(0, 2).map(row => row.product)} /></span>{pick.away.length > 0 && <span>能用国外的话<Names names={pick.away.slice(0, 2).map(row => row.product)} /></span>}<a className="text-inline" href="#which">凭什么</a></p>;
}

/** 每一步找谁、盲测没考到什么、场景里怎么说、拿去商用留意谁。 */
export function Which({ pick }: { pick: MethodPick }) {
  return <section id="which" className="part" aria-labelledby="which-title">
    <header><h2 id="which-title">这件事，用哪个 AI</h2><p>名字按盲测当天的名次算，分不出高下的都列着，页头先写协议读到了的。测的是各家最靠前的型号，免费版给的不一定是它。</p></header>
    <Combo roles={pick.kit.roles} />
    <p className="which-gap">{pick.kit.gap}</p>
    {pick.cases.length > 0 && <><h3 className="which-title">你的情况更具体的话</h3><ul className="rows choice-rows">{pick.cases.map(item => <li key={item.href}><Link href={item.href}><h4>{item.label}</h4><p>{item.answer}</p><span>{item.strength}</span></Link></li>)}</ul></>}
    {pick.wary.length > 0 && <p className="which-wary">要交给客户的话，先看协议。{pick.wary.map(group => <span key={group.label}>{group.label}：{group.items.map((item, index) => <span key={item.name}>{index > 0 && "、"}<Link className="text-inline" href={item.href}>{item.name}</Link></span>)}。</span>)}</p>}
  </section>;
}
