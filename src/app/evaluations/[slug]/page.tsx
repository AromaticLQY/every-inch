import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Download } from "lucide-react";
import { getCatalog } from "@/lib/content";
import { getEvaluationReport } from "@/server/evaluation";
import {
  CandidatePicker,
  ProtocolCases,
  ProtocolDimensions,
  ProtocolGates,
  ProtocolSnapshot,
  PublishedRuns,
} from "@/components/evaluation-sections";
import {
  dateLabel,
  evaluationStage,
  ProtocolMeta,
  queryText,
  ResearchBreadcrumbs,
} from "@/components/research-ui";
import "@/components/evaluation.css";
export const dynamic = "force-dynamic";
export async function generateMetadata({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<Record<string,string|string[]|undefined>>}):Promise<Metadata> {
  const [catalog, {slug}, query] = await Promise.all([getCatalog(), params, searchParams]);
  const suite = catalog.suites.find(item => item.slug === slug || item.id === slug);
  return {title:suite ? `${suite.title}${queryText(query.environment) === "fixture" ? "（演示）" : ""}` : "场景评测详情"};
}
export default async function EvaluationDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [catalog, { slug }, query] = await Promise.all([
    getCatalog(),
    params,
    searchParams,
  ]);
  const suite = catalog.suites.find(
    (item) => item.slug === slug || item.id === slug,
  );
  if (!suite) notFound();
  const environment =
    queryText(query.environment) === "fixture" ? "fixture" : "live";
  const report = await getEvaluationReport(suite.id, environment);
  const stage = evaluationStage(report);
  const task = catalog.tasks.find((item) => item.id === suite.taskId);
  const methods = catalog.methods.filter(
    (item) => item.taskId === suite.taskId,
  );
  return (
    <div className="container research-page">
      <ResearchBreadcrumbs
        items={[
          { label: "场景评测", href: "/evaluations" },
          { label: task?.title ?? suite.title },
        ]}
      />
      {environment === "fixture" && (
        <p className="notice warning" role="status">
          演示样例，非真实产品评测。以下记录只用于验证软件流程，不支持产品推荐。
          <Link href={`/evaluations/${suite.slug}`}> 返回真实证据视图</Link>
        </p>
      )}
      <header className="evaluation-detail-header">
        <div>
          <span className="eyebrow">固定任务 · 对照评测</span>
          <h1>{suite.title}</h1>
          <p>{suite.summary}</p>
          <ProtocolMeta suite={suite} report={report} />
          <div className="research-actions">
            <a className="button" href="#compare-selection">
              选择方案比较
              <ArrowRight size={15} />
            </a>
            {methods[0] && (
              <Link
                className="button secondary"
                href={`/methods/${methods[0].slug}`}
              >
                先看怎么做
              </Link>
            )}
          </div>
        </div>
        <aside className="evaluation-state-card">
          <span className={`badge ${report.comparable ? "good" : "neutral"}`}>
            {stage.label}
          </span>
          <h2>{stage.title}</h2>
          <p>{stage.description}</p>
          <a href="#published-runs">
            查看公开运行记录
            <ArrowRight size={14} />
          </a>
        </aside>
      </header>
      <section className="evaluation-section">
        <div className="section-head">
          <h2>先看这次怎么比</h2>
          <span className="badge neutral">协议 v{suite.version}</span>
        </div>
        <ProtocolSnapshot suite={suite} />
      </section>
      <section className="evaluation-section" id="compare-selection">
        <div className="section-head">
          <h2>同一任务的候选方案</h2>
          <p>网页产品、API 与人工流程分别记录。</p>
        </div>
        <CandidatePicker suite={suite} environment={environment} />
      </section>
      <section className="evaluation-section">
        <div className="section-head">
          <h2>必须先通过的硬门槛</h2>
          <p>任一关键门槛失败，不会被平均分掩盖。</p>
        </div>
        <ProtocolGates suite={suite} />
      </section>
      <section className="evaluation-section">
        <div className="section-head">
          <h2>这个任务，怎样判分</h2>
          <p>权重只适用于本协议，不用于跨领域总榜。</p>
        </div>
        <ProtocolDimensions suite={suite} />
      </section>
      <section className="evaluation-section" id="published-runs">
        <div className="section-head">
          <h2>结果与原始证据</h2>
          <a
            href={`/api/evaluations/${suite.id}/evidence`}
            className="research-shortcut"
            target="_blank"
            rel="noopener noreferrer"
          >
            公开证据清单
            <ArrowRight size={14} />
          </a>
        </div>
        <PublishedRuns report={report} />
      </section>
      <section className="evaluation-section">
        <div className="section-head">
          <h2>固定测试包</h2>
          <p>案例材料和参考规则在运行前固定。</p>
        </div>
        <ProtocolCases suite={suite} />
      </section>
      <details className="research-disclosure">
        <summary>协议版本、提示词与复现信息</summary>
        <div>
          <div className="protocol-meta">
            <span>冻结日期 {dateLabel(suite.frozenAt, "待冻结")}</span>
            <span>版本 v{suite.version}</span>
          </div>
          <p>材料或规则改变时，应建立新版本，历史结果保留在原协议下。</p>
          <h3>协议哈希</h3>
          <pre>{report.protocolHash}</pre>
          <h3>统一任务提示词</h3>
          <pre>{suite.prompt}</pre>
          <a
            href={`/api/evaluations/${suite.id}`}
            download={`${suite.slug}-v${suite.version}.json`}
            className="research-shortcut"
          >
            <Download size={15} />
            下载协议与公开结果 JSON
          </a>
        </div>
      </details>
      {methods.length > 0 && (
        <section className="evaluation-section">
          <div className="section-head">
            <h2>照着完成这个任务</h2>
          </div>
          <div className="research-related-list">
            {methods.map((method) => (
              <Link key={method.id} href={`/methods/${method.slug}`}>
                {method.title}
                <ArrowRight size={16} />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
