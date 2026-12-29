import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCatalog } from "@/lib/content";
import { ExamItem } from "@/components/exam-item";
import { examOpen, examQuestion } from "@/lib/exam";
import { getEvaluationReport } from "@/server/evaluation";
import { CandidatePicker, ProtocolDimensions, ProtocolGates, ProtocolSnapshot, PublishedRuns } from "@/components/evaluation-sections";
import { dateLabel, evaluationStage, queryText } from "@/components/research-ui";
import { PRACTICE_BY_METHOD } from "../../../../content/practice";
import "@/components/evaluation.css";
import { inSite, queryOf, STATIC } from "@/lib/mode";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
export const generateStaticParams = async () => (await getCatalog()).suites.map(item => ({ slug: item.slug }));
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [catalog, { slug }, query] = await Promise.all([getCatalog(), params, queryOf(searchParams)]);
  const suite = catalog.suites.find(item => item.slug === slug || item.id === slug), task = catalog.tasks.find(item => item.id === suite?.taskId);
  return { title: suite ? `${task?.title ?? suite.title} · 五道考题${queryText(query.environment) === "fixture" ? "（演示）" : ""}` : "考题", description: suite ? `${suite.cases.length} 道题，看 AI 在“${task?.title ?? suite.title}”这件事上会不会编。题目和标准答案都公开。` : undefined };
}
export default async function EvaluationDetailPage({ params, searchParams }: Props) {
  const [catalog, { slug }, query] = await Promise.all([getCatalog(), params, queryOf(searchParams)]);
  const suite = catalog.suites.find(item => item.slug === slug || item.id === slug);
  if (!suite) notFound();
  const environment = queryText(query.environment) === "fixture" ? "fixture" : "live";
  const report = await getEvaluationReport(suite.id, environment), stage = evaluationStage(report);
  const task = catalog.tasks.find(item => item.id === suite.taskId), method = catalog.methods.find(item => item.taskId === suite.taskId), practice = PRACTICE_BY_METHOD.get(suite.taskId);
  const open = examOpen(suite), taken = report.candidates.some(item => item.totalRuns > 0);
  return <div className="container exam-page">
    <header className="page-top"><nav className="crumbs" aria-label="当前位置"><Link href="/evaluations">测评数据</Link><span aria-current="page">{task?.title}</span></nav><h1>{practice?.trap ?? suite.title}</h1><p className="page-lead">{suite.cases.length} 道题，看它在“{task?.title ?? suite.title}”这件事上会不会编。</p>{method && <Link className="go" href={`/methods/${method.slug}`}>先学怎么做</Link>}</header>
    <div>
      {environment === "fixture" && <p className="notice warning" role="status">演示样例，非真实产品评测。下面的记录只用来检查软件流程，不能拿来选产品。<Link className="text-link" href={`/evaluations/${suite.slug}`}>回到真实记录</Link></p>}
      <section className="part" id="questions" aria-labelledby="questions-title"><header><h2 id="questions-title">这 {suite.cases.length} 道题</h2><p>灰底是交给它的材料，黄底是该怎么答。材料都是编的，坑是故意埋的。</p></header>
        {open ? <ol className="exam">{suite.cases.map((item, index) => <ExamItem key={item.id} question={examQuestion(item)} at={index + 1} />)}</ol> : <p className="notice">这套题的材料还没公开，先看评分办法。</p>}
      </section>
      <section className="part" id="published-runs" aria-labelledby="results-title"><header><h2 id="results-title">哪些工具考过了</h2>{taken && <a className="go" href={`/api/evaluations/${suite.id}/evidence`} target="_blank" rel="noopener noreferrer">公开证据</a>}</header>
        {report.runs.length ? <PublishedRuns report={report} /> : <div className="entrants"><ul>{suite.candidates.map(item => <li key={item.id}><span>{item.label.replace(/ · 默认操作$/, "")}</span><i aria-hidden="true" /><em>{report.candidates.find(entry => entry.candidateId === item.id)?.totalRuns ? "待复核" : "还没考"}</em></li>)}</ul><p>{taken ? stage.description : "一款都还没考。没考过不是零分，也不代表它不行。"}</p></div>}
      </section>
      <details className="method-more" open={environment === "fixture"}><summary>正式评测怎么打分</summary><div className="protocol">
        <h3>共同条件</h3><ProtocolSnapshot suite={suite} />
        <h3>一票否决</h3><ProtocolGates suite={suite} />
        <h3>打分项</h3><ProtocolDimensions suite={suite} />
        {(taken || environment === "fixture") && <div id="compare-selection"><h3>并排比两个方案</h3><CandidatePicker suite={suite} environment={environment} /></div>}
        <p className="protocol-foot">第 {suite.version} 版，{dateLabel(suite.frozenAt, "还没定稿")} 定稿。题目或规则改了就出新版，旧成绩留在旧版里。<a href={STATIC ? inSite(`/rules/${suite.slug}.json`) : `/api/evaluations/${suite.id}`} download={`${suite.slug}-v${suite.version}.json`} className="text-link">下载完整规则</a></p>
        <p className="protocol-hash">校验码 <code>{report.protocolHash}</code></p>
      </div></details>
    </div>
  </div>;
}
