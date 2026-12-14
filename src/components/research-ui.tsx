import Link from "next/link";

import type {
  EvaluationReport,
  EvaluationRun,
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
      label: "已有成绩",
      title: `${valid} 次已核对`,
      description:
        "只说明它在这套题、这些条件下的表现。换件事就得重新考。",
    };
  if (report.candidates.some((item) => item.reason === "evidence_unavailable"))
    return {
      label: "证据失效",
      title: "有几份证据打不开了",
      description: "证据核对好之前，分数先不给看。",
    };
  if (report.candidates.some((item) => item.reason === "awaiting_review"))
    return {
      label: "等人核对",
      title: `考了 ${total} 次，等人核对`,
      description:
        "核对完才公开答卷和分数。",
    };
  if (report.candidates.some((item) => item.gateStatus === "fail"))
    return {
      label: "碰了底线",
      title: valid ? `${valid} 次已核对` : "先看它错在哪",
      description:
        "碰了底线就不算合格，平均分再高也没用。逐题看它错在哪。",
    };
  if (total > 0)
    return {
      label: "还没考完",
      title: valid ? `${valid} 次已核对` : `考了 ${total} 次`,
      description:
        "题没做全，先不给总分，也不分先后。",
    };
  return {
    label: "还没考",
    title: "题出好了，还没有工具交卷",
    description: "还没考，所以没有分数。没考不等于零分。",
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
