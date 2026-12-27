import Link from "next/link";
import type { Catalog, EvaluationReport, EvaluationSuite, Product } from "@/lib/domain";
import { choicesFor } from "@/lib/picks";
import { PICKS } from "../../content/picks";
import { standing } from "@/lib/arena";
import { RIGHTS } from "@/lib/rights";
import { priceLead } from "@/lib/price-lead";
import { Strengths } from "./profile";
import { ToolMark } from "./tool-mark";
import { PRACTICE_BY_METHOD } from "../../content/practice";
import { evaluationStage } from "./research-ui";

/** 一个工具一行：干什么用、多少钱、这个站里拿它做什么。 */
export function ToolRow({ product, catalog }: { product: Product; catalog: Catalog }) {
  const choices = choicesFor(PICKS, product.id).slice(0, 2), methods = catalog.methods.filter(item => item.productIds.includes(product.id)).slice(0, choices.length ? 1 : 2), board = standing(product.id);
  return <li className="tool-row">
    <ToolMark name={product.name} size={40} />
    <div><h3><Link href={`/tools/${product.slug}`}>{product.name}</Link></h3><p>{product.summary}</p></div>
    <div className="tool-price"><details><summary>{priceLead(product.pricing)}</summary><p>{product.pricing}</p><p className="quiet">{product.pricingCheckedAt ? <time dateTime={product.pricingCheckedAt}>{Number(product.pricingCheckedAt.slice(5, 7))} 月 {Number(product.pricingCheckedAt.slice(8, 10))} 日看的价格</time> : "没查到能公开核对的价格"}</p></details>{product.commercial && <p className="rights-tag" data-rights={product.commercial}>{RIGHTS[product.commercial]}</p>}</div>
    <div className="tool-board">{board ? <Strengths {...board} /> : <p className="quiet">不在盲测榜上</p>}</div>
    {choices.length + methods.length > 0 && <p className="tool-uses">{choices.map(item => <Link key={`${item.slug}-${item.id}`} href={`/picks/${item.slug}?for=${item.id}`}>{item.title}，{item.label}</Link>)}{methods.map(method => <Link key={method.id} href={`/methods/${method.slug}`}>{method.title}</Link>)}</p>}
  </li>;
}
export function EvaluationRow({ suite, report, catalog }: { suite: EvaluationSuite; report: EvaluationReport; catalog: Catalog }) {
  const task = catalog.tasks.find(item => item.id === suite.taskId), practice = PRACTICE_BY_METHOD.get(suite.taskId), stage = evaluationStage(report);
  return <li><Link href={`/evaluations/${suite.slug}`}><h3>{practice?.trap ?? suite.summary}</h3><p>{task?.title ?? suite.title}</p><span>{report.comparable ? stage.title : report.candidates.some(item => item.totalRuns > 0) ? stage.label : `${suite.cases.length} 道题`}</span></Link></li>;
}
