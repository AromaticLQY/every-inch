import Link from "next/link";
import type { ToolLine } from "@/lib/tool-line";
import { Chip } from "./block";
import { ToolMark } from "./tool-mark";

const SELL: Record<ToolLine["sell"], string> = { yes: "能商用", paid: "付费后能商用", no: "协议不许商用", unknown: "商用没写清" };
/** 一款工具一行：干什么用，免不免费，能不能商用，哪几件事选它。选了一件事，就只说那件事里什么时候选它。 */
export function ToolLineRow({ item, thing = null }: { item: ToolLine; thing?: string | null }) {
  const uses = thing ? item.uses.filter(use => use.slug === thing) : item.uses.filter(use => !use.more);
  return <li className="tool-line">
    <ToolMark name={item.name} size={48} />
    <div><h3><Link href={`/tools/${item.slug}`}>{item.name}</Link></h3><p>{item.summary}</p>{item.best && <p className="tool-best"><Link href={`/?test=${item.best.test}`}>{item.best.label}盲测</Link>{item.best.place}</p>}</div>
    <p className="tool-has"><span data-has={item.free === null ? "unknown" : item.free ? "yes" : "no"}>{item.free === null ? "免费版没核到" : item.free ? "有免费版" : "没有免费版"}</span><span data-has={item.sell === "unknown" ? "unknown" : item.sell === "no" ? "no" : "yes"}>{SELL[item.sell]}</span>{item.price && <small>{item.price}</small>}</p>
    {uses.length > 0 ? <ul className="tool-picked">{uses.map(use => <li key={`${use.slug}-${use.id}`}><Link href={`/picks/${use.slug}?for=${use.id}`}><Chip scene={use.slug} size={17} />{thing ? use.label : <>{use.short}<span className="sr-only">，{use.label}</span></>}</Link></li>)}</ul> : item.beside ? <ul className="tool-picked"><li><Link href={`/picks/${item.beside}#shelf`}><Chip scene={item.beside} size={17} />没有测评，先比条款</Link></li></ul> : <p className="quiet">还没有哪件事选它</p>}
  </li>;
}
