import { randomUUID } from "node:crypto";
import { z } from "zod";
import type { User } from "../lib/domain.ts";
import { db, transaction } from "./db.ts";
import { assert } from "./errors.ts";
import { assertEditorActor } from "./maintenance.ts";
import { audit, hash, now } from "./repository.ts";
import type {
  CostKind,
  CostRecord,
  LaborRecord,
  Measurement,
} from "../lib/maintenance-types.ts";
export type {
  CostKind,
  CostRecord,
  LaborRecord,
  Measurement,
} from "../lib/maintenance-types.ts";
const currencies = new Set(Intl.supportedValuesOf("currency"));
const dateInput = z
  .string()
  .min(10)
  .max(40)
  .refine((value) => {
    if (!Number.isFinite(Date.parse(value))) return false;
    // Date.parse normalizes impossible dates, e.g. February 31, instead of rejecting them.
    const date = value.slice(0, 10);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      new Date(date).toISOString().slice(0, 10) !== date
    )
      return false;
    return (
      value === date ||
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(
        value,
      )
    );
  }, "日期需为有效 ISO 日期或时间")
  .transform((value) => new Date(value).toISOString());
const costSchema = z
  .object({
    runId: z.string().min(1).max(160),
    kind: z.enum(["subscription", "per_run", "tool", "amortized"]),
    measurement: z.enum(["actual", "estimate", "unknown"]),
    amount: z.number().finite().nonnegative().nullable(),
    currency: z
      .string()
      .length(3)
      .transform((value) => value.toUpperCase())
      .refine((value) => currencies.has(value)),
    occurredAt: dateInput,
    basis: z.string().trim().min(5).max(3000),
    sourceAssetId: z.string().min(1).max(160).nullable().optional(),
    sourceUrl: z.string().url().max(2048).nullable().optional(),
    periodStart: dateInput.nullable().optional(),
    periodEnd: dateInput.nullable().optional(),
    allocation: z.string().trim().max(3000).nullable().optional(),
    idempotencyKey: z.string().min(8).max(160),
  })
  .strict()
  .superRefine((value, context) => {
    if ((value.measurement === "unknown") !== (value.amount === null))
      context.addIssue({
        code: "custom",
        message: "未知金额必须为 null；已知金额不可缺失",
      });
    if (value.kind === "amortized" && value.measurement === "actual")
      context.addIssue({
        code: "custom",
        message: "摊销是假设口径，不能标为实测费用",
      });
    if (
      value.kind === "amortized" &&
      value.measurement === "estimate" &&
      (!value.allocation || value.allocation.length < 5)
    )
      context.addIssue({ code: "custom", message: "摊销预估必须说明分摊假设" });
    if (
      value.kind === "subscription" &&
      value.measurement !== "unknown" &&
      (!value.periodStart || !value.periodEnd)
    )
      context.addIssue({ code: "custom", message: "订阅费用必须说明覆盖期间" });
    if (
      value.periodStart &&
      value.periodEnd &&
      value.periodEnd < value.periodStart
    )
      context.addIssue({ code: "custom", message: "期间结束早于开始" });
  });
export type CostInput = z.input<typeof costSchema>;
const laborSchema = z
  .object({
    runId: z.string().min(1).max(160),
    stage: z.enum(["setup", "operate", "revise", "review", "wait"]),
    scope: z.enum(["one_time", "per_run"]).optional(),
    measurement: z.enum(["actual", "estimate", "unknown"]),
    minutes: z.number().finite().nonnegative().nullable(),
    occurredAt: dateInput,
    basis: z.string().trim().min(5).max(3000),
    idempotencyKey: z.string().min(8).max(160),
  })
  .strict()
  .superRefine((value, context) => {
    if ((value.measurement === "unknown") !== (value.minutes === null))
      context.addIssue({
        code: "custom",
        message: "未知时间必须为 null，不能写成零",
      });
    if (value.stage === "setup" && value.scope && value.scope !== "one_time")
      context.addIssue({
        code: "custom",
        message: "设置时间须单独记录为一次性成本",
      });
  });
export type LaborInput = z.input<typeof laborSchema>;

function costFrom(row: Record<string, unknown>): CostRecord {
  return {
    id: String(row.id),
    runId: String(row.run_id),
    environment: row.environment as CostRecord["environment"],
    kind: row.kind as CostKind,
    measurement: row.measurement as Measurement,
    amount: row.amount === null ? null : Number(row.amount),
    currency: String(row.currency),
    occurredAt: String(row.occurred_at),
    basis: String(row.basis),
    sourceAssetId: row.source_asset_id ? String(row.source_asset_id) : null,
    sourceUrl: row.source_url ? String(row.source_url) : null,
    periodStart: row.period_start ? String(row.period_start) : null,
    periodEnd: row.period_end ? String(row.period_end) : null,
    allocation: row.allocation ? String(row.allocation) : null,
    status: row.status as CostRecord["status"],
    version: Number(row.version),
    actorId: String(row.actor_id),
    idempotencyKey: String(row.idempotency_key),
    voidReason: row.void_reason ? String(row.void_reason) : null,
    voidActorId: row.void_actor_id ? String(row.void_actor_id) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}
function laborFrom(row: Record<string, unknown>): LaborRecord {
  return {
    id: String(row.id),
    runId: String(row.run_id),
    environment: row.environment as LaborRecord["environment"],
    stage: row.stage as LaborRecord["stage"],
    scope: row.scope as LaborRecord["scope"],
    measurement: row.measurement as Measurement,
    minutes: row.minutes === null ? null : Number(row.minutes),
    occurredAt: String(row.occurred_at),
    basis: String(row.basis),
    actorId: String(row.actor_id),
    idempotencyKey: String(row.idempotency_key),
    createdAt: String(row.created_at),
  };
}
function runEnvironment(id: string) {
  const run = db()
    .prepare("SELECT environment FROM eval_runs WHERE id=?")
    .get(id);
  assert(run, 404, "NOT_FOUND", "运行记录不存在。");
  return String(run.environment) as "live" | "fixture";
}

/** Values are operator-provided observations; this service does not estimate bills or convert currencies. */
export function recordCost(actor: User, input: CostInput): CostRecord {
  assertEditorActor(actor, true);
  const parsed = costSchema.safeParse(input);
  assert(
    parsed.success,
    422,
    "INVALID_COST_RECORD",
    "费用记录不完整：请核对金额/未知状态、币种、日期、期间与依据。",
  );
  const value = parsed.data,
    environment = runEnvironment(value.runId);
  if (value.sourceUrl) {
    const url = new URL(value.sourceUrl);
    assert(
      url.protocol === "https:" && !url.username && !url.password,
      422,
      "INVALID_COST_SOURCE",
      "费用来源须为不含凭证的 HTTPS 地址。",
    );
  }
  if (value.sourceAssetId) {
    const asset = db()
      .prepare("SELECT environment,deleted_at FROM evidence_assets WHERE id=?")
      .get(value.sourceAssetId);
    assert(
      asset && !asset.deleted_at && asset.environment === environment,
      422,
      "COST_EVIDENCE_MISMATCH",
      "费用证据不存在或与运行环境不一致。",
    );
  }
  const payloadHash = hash(value);
  return transaction(() => {
    const old = db()
      .prepare(
        "SELECT * FROM cost_records WHERE actor_id=? AND idempotency_key=?",
      )
      .get(actor.id, value.idempotencyKey);
    if (old) {
      assert(
        old.payload_hash === payloadHash,
        409,
        "IDEMPOTENCY_CONFLICT",
        "同一幂等键已用于不同的费用记录。",
      );
      return costFrom(old);
    }
    const id = randomUUID(),
      time = now();
    db()
      .prepare(
        "INSERT INTO cost_records(id,run_id,environment,kind,measurement,amount,currency,occurred_at,basis,source_asset_id,source_url,period_start,period_end,allocation,status,version,actor_id,idempotency_key,payload_hash,void_reason,void_actor_id,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,'active',1,?,?,?,NULL,NULL,?,?)",
      )
      .run(
        id,
        value.runId,
        environment,
        value.kind,
        value.measurement,
        value.amount,
        value.currency,
        value.occurredAt,
        value.basis,
        value.sourceAssetId ?? null,
        value.sourceUrl ?? null,
        value.periodStart ?? null,
        value.periodEnd ?? null,
        value.allocation ?? null,
        actor.id,
        value.idempotencyKey,
        payloadHash,
        time,
        time,
      );
    audit(actor.id, "cost.record", "eval_run", value.runId, null, {
      recordId: id,
      kind: value.kind,
      measurement: value.measurement,
      currency: value.currency,
    });
    return costFrom(
      db().prepare("SELECT * FROM cost_records WHERE id=?").get(id)!,
    );
  });
}

export function voidCost(
  actor: User,
  id: string,
  input: { expectedVersion: number; reason: string },
): CostRecord {
  assertEditorActor(actor, true);
  assert(
    Number.isInteger(input.expectedVersion) &&
      input.expectedVersion > 0 &&
      typeof input.reason === "string" &&
      input.reason.trim().length >= 5 &&
      input.reason.length <= 3000,
    422,
    "INVALID_COST_VOID",
    "作废需提供当前版本和至少五个字符的理由。",
  );
  return transaction(() => {
    const old = db().prepare("SELECT * FROM cost_records WHERE id=?").get(id);
    assert(old, 404, "NOT_FOUND", "费用记录不存在。");
    assert(
      Number(old.version) === input.expectedVersion,
      409,
      "VERSION_CONFLICT",
      "费用记录已变化，请刷新后重试。",
    );
    assert(
      old.status === "active",
      409,
      "COST_ALREADY_VOID",
      "费用记录已经作废。",
    );
    const time = now();
    db()
      .prepare(
        "UPDATE cost_records SET status='void',version=version+1,void_reason=?,void_actor_id=?,updated_at=? WHERE id=? AND version=?",
      )
      .run(input.reason.trim(), actor.id, time, id, input.expectedVersion);
    audit(
      actor.id,
      "cost.void",
      "cost_record",
      id,
      { version: old.version, status: old.status },
      {
        version: Number(old.version) + 1,
        status: "void",
        reason: input.reason.trim(),
      },
    );
    return costFrom(
      db().prepare("SELECT * FROM cost_records WHERE id=?").get(id)!,
    );
  });
}

export function recordLabor(actor: User, input: LaborInput): LaborRecord {
  assertEditorActor(actor, true);
  const parsed = laborSchema.safeParse(input);
  assert(
    parsed.success,
    422,
    "INVALID_TIME_RECORD",
    "请分别记录设置、操作、修订、复核或等待，并说明时间依据；未知时间用 null。",
  );
  const value = {
      ...parsed.data,
      scope:
        parsed.data.scope ??
        (parsed.data.stage === "setup" ? "one_time" : "per_run"),
    },
    environment = runEnvironment(parsed.data.runId),
    payloadHash = hash(value);
  return transaction(() => {
    const old = db()
      .prepare(
        "SELECT * FROM labor_records WHERE actor_id=? AND idempotency_key=?",
      )
      .get(actor.id, value.idempotencyKey);
    if (old) {
      assert(
        old.payload_hash === payloadHash,
        409,
        "IDEMPOTENCY_CONFLICT",
        "同一幂等键已用于不同的时间记录。",
      );
      return laborFrom(old);
    }
    const id = randomUUID(),
      time = now();
    db()
      .prepare(
        "INSERT INTO labor_records(id,run_id,environment,stage,scope,measurement,minutes,occurred_at,basis,actor_id,idempotency_key,payload_hash,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)",
      )
      .run(
        id,
        value.runId,
        environment,
        value.stage,
        value.scope,
        value.measurement,
        value.minutes,
        value.occurredAt,
        value.basis,
        actor.id,
        value.idempotencyKey,
        payloadHash,
        time,
      );
    audit(actor.id, "time.record", "eval_run", value.runId, null, {
      recordId: id,
      stage: value.stage,
      scope: value.scope,
      measurement: value.measurement,
    });
    return laborFrom(
      db().prepare("SELECT * FROM labor_records WHERE id=?").get(id)!,
    );
  });
}

type LedgerFilters = {
  runId?: string;
  environment?: "live" | "fixture";
  limit?: number;
  offset?: number;
};
function filterQuery(filters: LedgerFilters) {
  const clauses: string[] = [],
    values: (string | number)[] = [];
  if (filters.runId) {
    clauses.push("run_id=?");
    values.push(filters.runId);
  }
  if (filters.environment) {
    assert(
      ["live", "fixture"].includes(filters.environment),
      422,
      "INVALID_LEDGER_FILTER",
      "费用环境筛选不合法。",
    );
    clauses.push("environment=?");
    values.push(filters.environment);
  }
  const limit = filters.limit ?? 100,
    offset = filters.offset ?? 0;
  assert(
    Number.isInteger(limit) &&
      limit >= 1 &&
      limit <= 500 &&
      Number.isInteger(offset) &&
      offset >= 0,
    422,
    "INVALID_LEDGER_FILTER",
    "费用分页范围不合法。",
  );
  return {
    where: clauses.length ? "WHERE " + clauses.join(" AND ") : "",
    values,
    limit,
    offset,
  };
}
export function listCosts(
  actor: User,
  filters: LedgerFilters = {},
): CostRecord[] {
  assertEditorActor(actor);
  const q = filterQuery(filters);
  return db()
    .prepare(
      `SELECT * FROM cost_records ${q.where} ORDER BY created_at DESC,id LIMIT ? OFFSET ?`,
    )
    .all(...q.values, q.limit, q.offset)
    .map(costFrom);
}
export function listLabor(
  actor: User,
  filters: LedgerFilters = {},
): LaborRecord[] {
  assertEditorActor(actor);
  const q = filterQuery(filters);
  return db()
    .prepare(
      `SELECT * FROM labor_records ${q.where} ORDER BY created_at DESC,id LIMIT ? OFFSET ?`,
    )
    .all(...q.values, q.limit, q.offset)
    .map(laborFrom);
}

/** Separate categories and units stay separate; there is intentionally no grand total. */
export function costTotals(actor: User, runId: string) {
  assertEditorActor(actor);
  runEnvironment(runId);
  return db()
    .prepare(
      "SELECT kind,measurement,currency,count(*) record_count,CASE WHEN measurement='unknown' THEN NULL ELSE SUM(amount) END amount FROM cost_records WHERE run_id=? AND status='active' GROUP BY kind,measurement,currency ORDER BY kind,measurement,currency",
    )
    .all(runId)
    .map((row) => ({
      kind: row.kind as CostKind,
      measurement: row.measurement as Measurement,
      currency: String(row.currency),
      recordCount: Number(row.record_count),
      amount: row.amount === null ? null : Number(row.amount),
    }));
}
export function laborTotals(actor: User, runId: string) {
  assertEditorActor(actor);
  runEnvironment(runId);
  return db()
    .prepare(
      "SELECT stage,scope,measurement,count(*) record_count,CASE WHEN measurement='unknown' THEN NULL ELSE SUM(minutes) END minutes FROM labor_records WHERE run_id=? GROUP BY stage,scope,measurement ORDER BY stage,scope,measurement",
    )
    .all(runId)
    .map((row) => ({
      stage: row.stage as LaborRecord["stage"],
      scope: row.scope as LaborRecord["scope"],
      measurement: row.measurement as Measurement,
      recordCount: Number(row.record_count),
      minutes: row.minutes === null ? null : Number(row.minutes),
      isHumanWork: row.stage !== "wait",
    }));
}
