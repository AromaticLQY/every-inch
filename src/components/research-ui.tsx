import Link from "next/link";
import { ArrowRight, ArrowUpRight, ExternalLink } from "lucide-react";
import type {
  Catalog,
  EvaluationReport,
  EvaluationRun,
  EvaluationSuite,
  Source,
  Verification,
} from "@/lib/domain";

export function queryText(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}
export function dateLabel(
  value: string | null | undefined,
  missing = "尚未实测",
): string {
  return value ? value.slice(0, 10) : missing;
}
export function verificationLabel(status: Verification): string {
  return {
    unverified: "未独立验证",
    vendor_claim: "厂商主张",
    tested: "已有实测记录",
    stale: "待复测",
  }[status];
}
export function ResearchBadge({ status }: { status: Verification }) {
  return (
    <span
      className={`badge ${status === "tested" ? "good" : status === "stale" ? "warn" : "neutral"}`}
    >
      {verificationLabel(status)}
    </span>
  );
}
export function ResearchBreadcrumbs({
  items,
}: {
  items: { label: string; href?: string }[];
}) {
  return (
    <nav className="breadcrumbs" aria-label="当前位置">
      <Link href="/">首页</Link>
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`}>
          <span aria-hidden="true">/</span>
          {item.href ? (
            <Link href={item.href}>{item.label}</Link>
          ) : (
            <span aria-current="page">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
export function ResearchEmpty({
  title,
  children,
  reset,
}: {
  title: string;
  children: React.ReactNode;
  reset?: string;
}) {
  return (
    <div className="empty-state">
      <h2>{title}</h2>
      <p>{children}</p>
      {reset && (
        <Link href={reset} className="button secondary">
          清除筛选
          <ArrowRight size={15} />
        </Link>
      )}
    </div>
  );
}
export function SourceReferences({
  ids,
  sources,
}: {
  ids: string[];
  sources: Source[];
}) {
  return (
    <span className="research-source-refs">
      {ids.length ? (
        [...new Set(ids)].map((id) => {
          const source = sources.find((item) => item.id === id);
          return source ? (
            <a
              key={id}
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="research-source-ref"
            >
              T{source.tier} · {source.name}
              <ArrowUpRight size={12} />
            </a>
          ) : (
            <span key={id} className="badge neutral">
              出处待修复
            </span>
          );
        })
      ) : (
        <span className="badge neutral">未验证</span>
      )}
    </span>
  );
}
export function SourceRegister({
  ids,
  catalog,
}: {
  ids: string[];
  catalog: Catalog;
}) {
  return (
    <div className="source-register">
      {[...new Set(ids)].map((id) => {
        const source = catalog.sources.find((item) => item.id === id);
        return source ? (
          <article id={`source-${source.id}`} key={id}>
            <div>
              <span className="badge neutral">T{source.tier}</span>
              <strong>{source.name}</strong>
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`打开出处：${source.name}`}
              >
                <ExternalLink size={16} />
              </a>
            </div>
            <p>{source.trustBasis}</p>
            {source.tier === 4 && (
              <p className="notice warning">厂商自述，未独立验证。</p>
            )}
            <small>
              {source.licenseNote} ·{" "}
              {source.checkedAt
                ? `核对 ${dateLabel(source.checkedAt)}`
                : "访问与许可待核对"}
            </small>
          </article>
        ) : null;
      })}
    </div>
  );
}
export function ProtocolMeta({
  suite,
  report,
}: {
  suite: EvaluationSuite;
  report: EvaluationReport;
}) {
  const publicRuns = report.runs;
  const cases = new Set(publicRuns.map((run) => run.caseId)).size;
  const last = [...publicRuns]
    .filter((run) => run.endedAt)
    .sort((a, b) =>
      (b.endedAt ?? "").localeCompare(a.endedAt ?? ""),
    )[0]?.endedAt;
  return (
    <div className="protocol-meta">
      <span>协议 v{suite.version}</span>
      <span>{suite.candidates.length} 个候选方案</span>
      <span>{cases} 个已公开案例</span>
      <span>{dateLabel(last, "暂无公开实测日期")}</span>
    </div>
  );
}
/** Only safe summary counts/reasons are used; draft outputs remain private. */
export function evaluationStage(report: EvaluationReport) {
  const total = report.candidates.reduce(
    (sum, item) => sum + item.totalRuns,
    0,
  );
  const valid = report.candidates.reduce(
    (sum, item) => sum + item.validRuns,
    0,
  );
  if (report.comparable)
    return {
      label: "已有同协议证据",
      title: `${valid} 条已确认运行记录`,
      description:
        "结论只适用于本任务及已覆盖条件，请结合硬门槛和原始证据判断。",
    };
  if (report.candidates.some((item) => item.reason === "evidence_unavailable"))
    return {
      label: "证据待重新核对",
      title: "部分证据当前不可用",
      description: "有关证据已失效或不再满足公开条件，相关评分暂停展示。",
    };
  if (report.candidates.some((item) => item.reason === "awaiting_review"))
    return {
      label: "待人工复核",
      title: `${total} 次运行已记录`,
      description:
        "已记录的运行等待人工核对；输出、评分和证据获准公开前，不形成推荐。",
    };
  if (report.candidates.some((item) => item.gateStatus === "fail"))
    return {
      label: "有硬门槛未通过",
      title: valid ? `${valid} 条已确认运行记录` : "先核对失败记录",
      description:
        "关键门槛失败不能被平均分掩盖，请逐案例查看原因，不作直接使用推荐。",
    };
  if (total > 0)
    return {
      label: "证据待补齐",
      title: valid ? `${valid} 条已确认运行记录` : `${total} 次运行已记录`,
      description:
        "已有部分记录，但覆盖或评分依据仍不足；暂无可比总分，候选方案不分先后。",
    };
  return {
    label: "待真实试用",
    title: "先公开协议，再形成结论",
    description: "还没有已记录的运行。暂无可比总分，未测不等于零分。",
  };
}
export function RunOrigin({ run }: { run: EvaluationRun }) {
  const origin =
    run.environment === "fixture"
      ? "演示样例，非真实评测"
      : run.origin === "first_party_test"
        ? "本站真实运行"
        : run.origin === "third_party_report"
          ? "第三方报告"
          : run.origin === "vendor_claim"
            ? "厂商主张"
            : "来源待核对";
  return (
    <span
      className={`badge ${run.environment === "fixture" ? "warn" : "neutral"}`}
    >
      {origin}
    </span>
  );
}
