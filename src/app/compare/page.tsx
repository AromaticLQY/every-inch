import Link from "next/link";

import { getCatalog } from "@/lib/content";
import { getEvaluationReport } from "@/server/evaluation";
import { resolveCompareSelection } from "@/lib/compare-selection";
import { methodDetailPath, methodsPath } from "@/lib/method-paths";
import type { Candidate, EvaluationRun } from "@/lib/domain";
import { CandidatePicker } from "@/components/evaluation-sections";
import {
  evaluationStage,
  queryText,
  ResearchBreadcrumbs,
} from "@/components/research-ui";
import "@/components/evaluation.css";
export const dynamic = "force-dynamic";
export const metadata = { title: "同任务方案对比" };
const gateText = { pass: "没碰", fail: "碰了", unknown: "还没查" };
function recordedTotal(
  runs: EvaluationRun[],
  field: "elapsedMs" | "humanMinutes" | "cost",
) {
  if (!runs.length) return "尚未记录";
  if (runs.some((run) => run[field] === null)) return "记录不完整";
  const total = runs.reduce((sum, run) => sum + (run[field] ?? 0), 0);
  if (field === "cost" && new Set(runs.map((run) => run.currency)).size > 1)
    return "含不同币种，请逐条核对";
  if (field === "cost")
    return `${total.toFixed(3)} ${runs[0].currency}（${runs.length} 次合计）`;
  if (field === "elapsedMs")
    return `${(total / 1000).toFixed(2)} 秒（执行等待合计）`;
  return `${total.toFixed(1)} 分钟（人工操作合计）`;
}
export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [catalog, query] = await Promise.all([getCatalog(), searchParams]);
  const suiteKey = queryText(query.evaluation);
  const suite = catalog.suites.find(
    (item) => item.slug === suiteKey || item.id === suiteKey,
  );
  if (!suite)
    return (
      <div className="container research-page">
        <ResearchBreadcrumbs
          items={[
            { label: "测评数据", href: "/evaluations" },
            { label: "比两个工具" },
          ]}
        />
        <header className="page-head">
          <h1>拿同一套题，比两个工具</h1>
          <p className="page-lead">题不一样，分数就不能放一起比。先挑一套题。</p>
        </header>
        <nav className="found-rows" aria-label="挑一套题">
          {catalog.suites.map(item => {
            const task = catalog.tasks.find(entry => entry.id === item.taskId);
            return <Link key={item.id} href={`/compare?evaluation=${item.slug}`}><span><strong>{task?.title ?? item.title}</strong><small>{item.candidates.map(candidate => candidate.label.replace(/ · 默认操作$/, "")).join("、")}</small></span></Link>;
          })}
        </nav>
      </div>
    );
  const environment =
    queryText(query.environment) === "fixture" ? "fixture" : "live";
  const detailPath = `/evaluations/${suite.slug}${environment === "fixture" ? "?environment=fixture" : ""}`;
  const report = await getEvaluationReport(suite.id, environment);
  const taskTitle = catalog.tasks.find(task => task.id === suite.taskId)?.title ?? suite.title;
  const taskMethods=catalog.methods.filter(method=>method.taskId===suite.taskId);
  const { ids, selected, error } = resolveCompareSelection(suite, {
    products: query.products,
    submitted: query.selection !== undefined,
    protocol: queryText(query.protocol),
  });
  const invalid = error !== null;
  const runsFor = (candidate: Candidate) =>
    report.runs.filter((run) => run.candidateId === candidate.id);
  const summaryFor = (candidate: Candidate) =>
    report.candidates.find((item) => item.candidateId === candidate.id);
  const selectedComparable =
    !invalid &&
    selected.every((candidate) => {
      const score = summaryFor(candidate)?.totalScore;
      return score !== null && score !== undefined;
    });
  const stage = evaluationStage({
    ...report,
    comparable: selectedComparable,
    candidates: report.candidates.filter((item) =>
      ids.includes(item.candidateId),
    ),
  });
  return (
    <div className="container research-page">
      <ResearchBreadcrumbs
        items={[
          { label: "测评数据", href: "/evaluations" },
          { label: taskTitle, href: detailPath },
          { label: "比一比" },
        ]}
      />
      <header className="compare-context">
        <div>
          <h1>{taskTitle}，比一比</h1>
          <p>
            第 {suite.version} 版题 · {suite.constraints.slice(0, 2).join(" · ")}
          </p>
        </div>
        <Link href={detailPath} className="button secondary">
          看这套题
        </Link>
      </header>
      {environment === "fixture" && (
        <p className="notice warning" role="status">
          演示样例，不是真的评测结果。
        </p>
      )}
      <details className="compare-selection-disclosure" open={invalid}>
        <summary>
          <span><strong>{invalid ? "重新选两个" : `正在比 ${selected.length} 个`}</strong><small>{selected.map(candidate => candidate.label.replace(/ · 默认操作$/, "")).join("、") || "先选两个"}</small></span>
          <span className="compare-selection-edit">更换方案</span>
        </summary>
        <CandidatePicker suite={suite} selected={ids} environment={environment} />
      </details>
      {invalid ? (
        <p className="notice error" role="alert">
          {error}
        </p>
      ) : (
        <>
          <p
            className={`notice ${selectedComparable ? "" : "warning"}`}
            role="status"
          >
            {selectedComparable
              ? "只比两边都做过的题，原始记录在下面。"
              : stage.description}
          </p>
          <section className="compare-overview" aria-labelledby="compare-overview-title">
            <div className="section-head"><h2 id="compare-overview-title">先看各考了多少</h2><p>按你选的顺序排，不是名次。</p></div>
            <div className="compare-summary-grid">
              {selected.map(candidate => {
                const summary = summaryFor(candidate);
                const score = summary?.totalScore;
                return <article className="compare-summary-card" key={candidate.id}>
                  <header><span className={`badge ${summary?.gateStatus === "pass" ? "good" : summary?.gateStatus === "fail" ? "danger" : "neutral"}`}>底线{gateText[summary?.gateStatus ?? "unknown"]}</span><h3>{candidate.label.replace(/ · 默认操作$/, "")}</h3><p>{candidate.plan.startsWith("待运行") ? "用哪个套餐，考的时候再记" : candidate.plan}</p></header>
                  <dl>
                    <div><dt>这套题总分</dt><dd>{score === null || score === undefined ? "还没有" : score.toFixed(1)}</dd></div>
                    <div><dt>考过几道</dt><dd>{summary?.validRuns ? `${summary.uniqueCases} 道` : "0 道"}</dd></div>
                    <div><dt>人工复核</dt><dd>{summary?.reason === "evidence_unavailable" ? "证据打不开" : summary?.reviewStatus === "confirmed" ? "核对过了" : summary?.totalRuns ? "等人核对" : "还没开始"}</dd></div>
                  </dl>
                  <Link className="text-link" href={`${detailPath}#published-runs`}>看原始记录</Link>
                </article>;
              })}
            </div>
          </section>
          <details className="compare-detail-disclosure">
            <summary><span><strong>一项一项对</strong><small>版本、条件、打分依据、花费</small></span><span aria-hidden="true"><span className="compare-expand">展开</span><span className="compare-collapse">收起</span></span></summary>
            <p className="compare-scroll-hint">表格可以左右滑。</p>
          <div
            className="research-table-wrap"
            tabIndex={0}
            role="region"
            aria-label="同任务方案对比表，窄屏可横向滚动"
          >
            <table className="research-table compare-table">
              <caption className="sr-only">{suite.title}，协议 v{suite.version}，{selected.map(candidate => candidate.label).join("、")} 的同任务记录；缺失结果不补为零分。</caption>
              <thead>
                <tr>
                  <th scope="col">比较项目</th>
                  {selected.map((candidate) => (
                    <th key={candidate.id} scope="col">
                      {candidate.label}
                      <small>{candidate.plan}</small>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">使用入口</th>
                  {selected.map((candidate) => (
                    <td key={candidate.id}>
                      {candidate.entry === "api"
                        ? "API"
                        : candidate.entry === "browser"
                          ? "网页产品"
                          : "人工流程"}
                      <small>不将 API 结果等同网页产品表现。</small>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">固定版本 / 地区</th>
                  {selected.map((candidate) => (
                    <td key={candidate.id}>
                      {candidate.version === "unknown"
                        ? "版本待记录"
                        : candidate.version}
                      <small>{candidate.region}</small>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">独立案例 / 运行</th>
                  {selected.map((candidate) => {
                    const summary = summaryFor(candidate);
                    return (
                      <td key={candidate.id}>
                        {summary?.totalRuns
                          ? summary.validRuns > 0
                            ? `${summary.uniqueCases} 个已确认案例 · ${summary.totalRuns} 次运行`
                            : `${summary.totalRuns} 次已记录 · 尚未公开案例`
                          : "尚未公开实测"}
                        <small>同案例重复运行不增加独立案例数。</small>
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <th scope="row">硬门槛</th>
                  {selected.map((candidate) => {
                    const summary = summaryFor(candidate);
                    return (
                      <td key={candidate.id}>
                        <span
                          className={`badge ${summary?.gateStatus === "pass" ? "good" : summary?.gateStatus === "fail" ? "danger" : "neutral"}`}
                        >
                          {gateText[summary?.gateStatus ?? "unknown"]}
                        </span>
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <th scope="row">人工复核</th>
                  {selected.map((candidate) => (
                    <td key={candidate.id}>
                      {summaryFor(candidate)?.reason === "evidence_unavailable"
                        ? "证据待重新核对"
                        : summaryFor(candidate)?.reviewStatus === "confirmed"
                          ? "已有确认记录"
                          : summaryFor(candidate)?.totalRuns
                            ? "待人工复核"
                            : "尚未开始"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">本任务总分</th>
                  {selected.map((candidate) => {
                    const score = summaryFor(candidate)?.totalScore;
                    return (
                      <td key={candidate.id}>
                        <strong>
                          {score === null || score === undefined
                            ? "暂不展示"
                            : score.toFixed(1)}
                        </strong>
                        <small>
                          {score === null || score === undefined
                            ? "缺失维度、门槛失败或证据不足时不补分。"
                            : "仅适用于本任务协议。"}
                        </small>
                      </td>
                    );
                  })}
                </tr>
                {suite.dimensions.map((dimension) => (
                  <tr key={dimension.id}>
                    <th scope="row">
                      {dimension.title}
                      <small>本协议权重 {dimension.weight}%</small>
                    </th>
                    {selected.map((candidate) => {
                      const records = runsFor(candidate).filter(
                        (run) =>
                          run.scores[dimension.id]?.value !== null &&
                          run.scores[dimension.id]?.value !== undefined,
                      );
                      return (
                        <td key={candidate.id}>
                          {records.length ? (
                            <details>
                              <summary>{records.length} 条原始评分</summary>
                              <div>
                                {records.map((run) => (
                                  <article key={run.id}>
                                    <strong>
                                      {run.scores[dimension.id].value} 分 ·{" "}
                                      {run.caseId} / 第{run.repetition}次
                                    </strong>
                                    <p>{run.scores[dimension.id].evidence}</p>
                                  </article>
                                ))}
                              </div>
                            </details>
                          ) : (
                            "未评分"
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                <tr>
                  <th scope="row">实际按次费用</th>
                  {selected.map((candidate) => (
                    <td key={candidate.id}>
                      {recordedTotal(runsFor(candidate), "cost")}
                      <small>不把固定订阅费擅自摊成单次费用。</small>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">执行等待时间</th>
                  {selected.map((candidate) => (
                    <td key={candidate.id}>
                      {recordedTotal(runsFor(candidate), "elapsedMs")}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">人工操作时间</th>
                  {selected.map((candidate) => (
                    <td key={candidate.id}>
                      {recordedTotal(runsFor(candidate), "humanMinutes")}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">设置与未覆盖条件</th>
                  {selected.map((candidate) => (
                    <td key={candidate.id}>{candidate.settings}</td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">公开证据</th>
                  {selected.map((candidate) => {
                    const evidence = summaryFor(candidate)?.evidenceIds ?? [];
                    return (
                      <td key={candidate.id}>
                        {evidence.length ? (
                          <a
                            className="research-shortcut"
                            href={`/api/evaluations/${suite.id}/evidence`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            本方案有 {evidence.length} 份公开证据；打开任务清单
                          </a>
                        ) : (
                          "暂无获准公开的证据"
                        )}
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
          </details>
        </>
      )}
      <section className="evaluation-section">
        <div className="section-head"><div><h2>不等分数，自己先做一遍</h2></div></div>
        {taskMethods.length>0?<div className="research-related-list">{taskMethods.map(method=><Link key={method.id} href={methodDetailPath(method.slug,methodsPath({task:suite.taskId}))}><div><strong>{method.title}</strong><p className="muted">{method.output}</p></div><span className="text-link">开始做</span></Link>)}</div>:<Link className="button secondary" href={methodsPath({task:suite.taskId})}>找方法</Link>}
      </section>
      <Link
        className="research-shortcut"
        href={`${detailPath}#published-runs`}
      >
        一道题一道题看
      </Link>
    </div>
  );
}
