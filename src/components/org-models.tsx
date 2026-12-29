import Link from "next/link";
import { ToolMark } from "@/components/tool-mark";
import { monthText } from "@/lib/dates";
import { rank, show } from "@/lib/metrics";
import { ALL } from "@/lib/models";
import "@/app/styles/models.css";

/** 工具页上：这一家在型号库里有哪几款，强的在前。 */
export function OrgModels({ org, name }: { org: string; name: string }) {
  const mine = rank(ALL.filter(item => item.org === org), "eci"); if (!mine.length) return null;
  const best = mine.find(item => item.eci), shown = mine.slice(0, 6), three = mine.filter(item => item.eci).slice(0, 3);
  return <section className="part" aria-labelledby="models-title"><header><h2 id="models-title">它背后的型号</h2><p>{best ? `综合考试最好的是 ${best.name}，${show("eci", best.eci![0])} 分。` : "综合考试还没有它家的成绩。"}在{/^[A-Za-z]/.test(name) ? " " : ""}{name}{/[A-Za-z]$/.test(name) ? " " : ""}里用到哪一款，以软件里显示的为准。</p><Link className="go" href={`/models?org=${org}`}>全部 {mine.length} 款</Link></header>
    <div className="model-links">{shown.map(item => <Link key={item.slug} href={`/models/${item.slug}`}><ToolMark name={item.product} size={34} /><b>{item.name}</b><span>{[item.eci && `综合考试 ${show("eci", item.eci[0])}`, item.cost !== null && `一份活 ${show("cost", item.cost)}`].filter(Boolean).join("，") || `${monthText(item.released)}发布`}</span></Link>)}</div>
    {three.length > 1 && <Link className="go" href={`/models?pin=${three.map(item => item.slug).join(",")}#side-by-side`}>最强的 {three.length} 款摆一起比</Link>}</section>;
}
