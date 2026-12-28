import Link from "next/link";
import type { Catalog, EvaluationReport, EvaluationSuite } from "@/lib/domain";
import { PRACTICE_BY_METHOD } from "../../content/practice";
import { evaluationStage } from "./research-ui";

export function EvaluationRow({ suite, report, catalog }: { suite: EvaluationSuite; report: EvaluationReport; catalog: Catalog }) {
  const task = catalog.tasks.find(item => item.id === suite.taskId), practice = PRACTICE_BY_METHOD.get(suite.taskId), stage = evaluationStage(report);
  return <li><Link href={`/evaluations/${suite.slug}`}><h3>{practice?.trap ?? suite.summary}</h3><p>{task?.title ?? suite.title}</p><span>{report.comparable ? stage.title : report.candidates.some(item => item.totalRuns > 0) ? stage.label : `${suite.cases.length} 道题`}</span></Link></li>;
}
