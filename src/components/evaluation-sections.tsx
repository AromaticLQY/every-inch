import { Check, FileText } from "lucide-react";
import type { EvaluationReport, EvaluationSuite } from "@/lib/domain";
import { InteractiveCandidatePicker } from "./candidate-picker";
import "./compare-interaction.css";
import {
  dateLabel,
  evaluationStage,
  RunOrigin,
} from "./research-ui";

export function CandidatePicker({
  suite,
  selected,
  environment = "live",
}: {
  suite: EvaluationSuite;
  selected?: string[];
  environment?: "live" | "fixture";
}) {
  const initial = selected
    ? suite.candidates.filter(candidate => selected.includes(candidate.id)).map(candidate => candidate.id)
    : suite.candidates.slice(0, 2).map(candidate => candidate.id);
  return <InteractiveCandidatePicker
    key={`${suite.id}:${suite.version}:${environment}:${initial.join(",")}`}
    slug={suite.slug}
    version={suite.version}
    candidates={suite.candidates}
    selected={initial}
    environment={environment}
  />;
}

export function ProtocolSnapshot({ suite }: { suite: EvaluationSuite }) {
  return (
    <dl className="protocol-snapshot">
      <div>
        <dt>适合谁</dt>
        <dd>{suite.audience}</dd>
      </div>
      <div>
        <dt>要交什么</dt>
        <dd>{suite.expectedFormat}</dd>
      </div>
      <div>
        <dt>大家都一样的条件</dt>
        <dd>
          <ul>
            {suite.constraints.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </dd>
      </div>
      <div>
        <dt>最多花多少</dt>
        <dd>
          每次最多 {suite.maxMinutes} 分钟，{suite.maxCost} {suite.currency}
          ；最多尝试 {suite.maxAttempts} 次。
          <br />
          这是上限，不是真花了这么多。
        </dd>
      </div>
      <div>
        <dt>人可以动手的地方</dt>
        <dd>{suite.allowedHumanWork}</dd>
      </div>
      <div>
        <dt>不用 AI 怎么做</dt>
        <dd>{suite.baseline}</dd>
      </div>
    </dl>
  );
}

export function ProtocolGates({ suite }: { suite: EvaluationSuite }) {
  return (
    <div className="gate-list">
      {suite.gates.map((gate) => (
        <article key={gate.id}>
          <h3>
            <Check size={16} />
            {gate.title}
          </h3>
          <p>{gate.rule}</p>
        </article>
      ))}
    </div>
  );
}

export function ProtocolDimensions({ suite }: { suite: EvaluationSuite }) {
  return (
    <div
      className="research-table-wrap"
      tabIndex={0}
      aria-label="任务评分维度，可横向滚动"
    >
      <table className="research-table">
        <thead>
          <tr>
            <th scope="col">看什么</th>
            <th scope="col">权重</th>
            <th scope="col">怎么判</th>
          </tr>
        </thead>
        <tbody>
          {suite.dimensions.map((dimension) => (
            <tr key={dimension.id}>
              <th scope="row">{dimension.title}</th>
              <td className="weight">{dimension.weight}%</td>
              <td>{dimension.anchor}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PublishedRuns({ report }: { report: EvaluationReport }) {
  const stage = evaluationStage(report);
  if (!report.runs.length)
    return (
      <div className="empty-state">
        <FileText size={28} />
        <h3>还没有答卷</h3>
        <p>{stage.description}</p>
      </div>
    );
  return (
    <div className="case-list">
      {report.runs.map((run) => {
        const candidate = report.suite.candidates.find(
          (item) => item.id === run.candidateId,
        );
        const test = report.suite.cases.find((item) => item.id === run.caseId);
        return (
          <details key={run.id} className="research-disclosure">
            <summary>
              {candidate?.label ?? run.candidateId} ·{" "}
              {test?.title ?? run.caseId} · 第 {run.repetition} 次
            </summary>
            <div>
              <div className="metadata">
                <RunOrigin run={run} />
                <span>
                  门槛：
                  {run.gateStatus === "pass"
                    ? "通过"
                    : run.gateStatus === "fail"
                      ? "未通过"
                      : "待确认"}
                </span>
                <span>
                  复核：
                  {run.reviewStatus === "confirmed"
                    ? "已确认"
                    : run.reviewStatus === "rejected"
                      ? "未采纳"
                      : "待复核"}
                </span>
              </div>
              <h3>原始结果</h3>
              <pre>{run.output || "本次没有形成可用输出。"}</pre>
              {run.failure && (
                <p className="notice error">失败记录：{run.failure}</p>
              )}
              <div className="protocol-meta">
                <span>{dateLabel(run.endedAt)}</span>
                <span>
                  执行耗时：
                  {run.elapsedMs === null
                    ? "未记录"
                    : `${(run.elapsedMs / 1000).toFixed(2)} 秒`}
                </span>
                <span>
                  人工操作：
                  {run.humanMinutes === null
                    ? "未记录"
                    : `${run.humanMinutes} 分钟`}
                </span>
                <span>
                  按次费用：
                  {run.cost === null ? "未记录" : `${run.cost} ${run.currency}`}
                </span>
              </div>
              <h3 style={{ marginTop: 20 }}>评分与依据</h3>
              {report.suite.dimensions.map((dimension) => (
                <p key={dimension.id}>
                  <strong>{dimension.title}</strong> ·{" "}
                  {run.scores[dimension.id]?.value ?? "未评分"}
                  <br />
                  {run.scores[dimension.id]?.evidence || "没有公开的评分依据。"}
                </p>
              ))}
              {run.reviewReason && <p>复核理由：{run.reviewReason}</p>}
              {run.evidenceIds.length > 0 && (
                <a
                  href={`/api/evaluations/${report.suite.id}/evidence`}
                  className="research-shortcut"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  查看获准公开的证据清单
                </a>
              )}
            </div>
          </details>
        );
      })}
    </div>
  );
}
