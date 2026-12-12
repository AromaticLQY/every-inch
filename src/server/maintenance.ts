import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { z } from "zod";
import type { EvaluationRun, Method, Source, User } from "../lib/domain.ts";
import { db, transaction } from "./db.ts";
import { assert } from "./errors.ts";
import {
  audit,
  hash,
  initializeCatalog,
  now,
  requireWritable,
} from "./repository.ts";
import type {
  MaintenanceItem,
  MaintenanceKind,
  MaintenanceStatus,
} from "../lib/maintenance-types.ts";
export type {
  MaintenanceItem,
  MaintenanceKind,
  MaintenanceStatus,
} from "../lib/maintenance-types.ts";

/** Service-level authorization also checks the persisted application identity. */
export function assertEditorActor(actor: User, write = false) {
  if (write) requireWritable();
  const user = db().prepare("SELECT role FROM users WHERE id=?").get(actor.id);
  assert(
    user && ["editor", "admin"].includes(String(user.role)),
    403,
    "FORBIDDEN",
    "需要编辑或管理员权限。",
  );
  return actor.id;
}
function parsed<T>(body: unknown): T | null {
  try {
    return JSON.parse(String(body)) as T;
  } catch {
    return null;
  }
}
function atTime(value?: string) {
  const timestamp = value ? Date.parse(value) : Date.now();
  assert(
    Number.isFinite(timestamp),
    422,
    "INVALID_SCAN_TIME",
    "扫描日期不合法。",
  );
  return { timestamp, iso: new Date(timestamp).toISOString() };
}
function itemFrom(row: Record<string, unknown>): MaintenanceItem {
  return {
    id: String(row.id),
    kind: row.kind as MaintenanceKind,
    entityType: String(row.entity_type),
    entityId: String(row.entity_id),
    environment: row.environment as "live" | "fixture",
    severity: row.severity as MaintenanceItem["severity"],
    title: String(row.title),
    detail: String(row.detail),
    facts: parsed<Record<string, unknown>>(row.facts) ?? {},
    status: row.status as MaintenanceStatus,
    version: Number(row.version),
    actorId: row.actor_id ? String(row.actor_id) : null,
    dispositionReason: row.disposition_reason
      ? String(row.disposition_reason)
      : null,
    firstSeenAt: String(row.first_seen_at),
    lastSeenAt: String(row.last_seen_at),
    updatedAt: String(row.updated_at),
  };
}
type Detected = Pick<
  MaintenanceItem,
  | "kind"
  | "entityType"
  | "entityId"
  | "environment"
  | "severity"
  | "title"
  | "detail"
  | "facts"
> & { fingerprint: unknown };
function detect(input: Detected, at: string) {
  const key = hash({
    kind: input.kind,
    type: input.entityType,
    id: input.entityId,
    environment: input.environment,
    fingerprint: input.fingerprint,
  });
  const old = db()
    .prepare("SELECT id FROM maintenance_items WHERE dedup_key=?")
    .get(key);
  if (old) {
    db()
      .prepare("UPDATE maintenance_items SET last_seen_at=? WHERE id=?")
      .run(at, String(old.id));
    return false;
  }
  db()
    .prepare(
      "INSERT INTO maintenance_items(id,dedup_key,kind,entity_type,entity_id,environment,severity,title,detail,facts,status,version,actor_id,disposition_reason,first_seen_at,last_seen_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,'open',1,NULL,NULL,?,?,?)",
    )
    .run(
      randomUUID(),
      key,
      input.kind,
      input.entityType,
      input.entityId,
      input.environment,
      input.severity,
      input.title,
      input.detail,
      JSON.stringify(input.facts),
      at,
      at,
      at,
    );
  return true;
}
function tableExists(name: string) {
  return Boolean(
    db()
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name=?")
      .get(name),
  );
}
function sourceErrorCode(value: unknown) {
  const code = String(value ?? "").split(":", 1)[0];
  return [
    "DEPENDENCY_FAILURE",
    "AI_PROVIDER_FAILED",
    "AI_PROVIDER_TIMEOUT",
    "AI_NOT_CONFIGURED",
    "AI_INPUT_LIMIT",
    "AI_INVALID_OUTPUT",
    "AI_RESPONSE_TOO_LARGE",
    "SOURCE_PERMISSION_PENDING",
    "SOURCE_DISABLED",
    "RATE_LIMITED",
    "FETCH_FAILED",
    "FETCH_TIMEOUT",
    "FETCH_HTTP_ERROR",
    "FETCH_TOO_LARGE",
  ].includes(code)
    ? code
    : "INGESTION_FAILED";
}
function configurationSnapshot(productId: string) {
  const d = db();
  return {
    productVersions: d
      .prepare(
        "SELECT id,version,body FROM product_versions WHERE product_id=? ORDER BY created_at,id",
      )
      .all(productId),
    plans: d
      .prepare(
        "SELECT id,product_version_id,plan_key,version,status,pricing_text,amount,currency,free_tier,source_id,checked_at,valid_from,valid_to FROM plans WHERE product_id=? ORDER BY id",
      )
      .all(productId),
    models: d
      .prepare(
        "SELECT l.id,l.product_version_id,l.model_version_id,l.relation,l.source_id,l.note,m.model_id,m.version_label,m.verification,m.released_at,m.body FROM product_model_links l JOIN product_versions p ON p.id=l.product_version_id LEFT JOIN model_versions m ON m.id=l.model_version_id WHERE p.product_id=? ORDER BY l.id",
      )
      .all(productId),
  };
}

/** A scan proposes human work only. It never starts a paid run, deletes evidence or edits scores. */
export function scanMaintenance(
  actor: User,
  options: {
    at?: string;
    environment?: "live" | "fixture";
    limit?: number;
  } = {},
) {
  assertEditorActor(actor, true);
  initializeCatalog();
  const { timestamp, iso } = atTime(options.at),
    environment = options.environment ?? "live",
    limit = options.limit ?? 1000;
  assert(
    ["live", "fixture"].includes(environment) &&
      Number.isInteger(limit) &&
      limit >= 1 &&
      limit <= 5000,
    422,
    "INVALID_SCAN_OPTIONS",
    "扫描范围不合法。",
  );
  const ninetyDays = 90 * 24 * 3600000;
  let created = 0,
    conditions = 0;
  const scanned = {
    methods: 0,
    runs: 0,
    assets: 0,
    sources: 0,
    products: 0,
    changes: 0,
  };
  const found = (input: Omit<Detected, "environment">) => {
    conditions++;
    if (detect({ ...input, environment }, iso)) created++;
  };
  transaction(() => {
    if (environment === "live")
      for (const row of db()
        .prepare(
          "SELECT id,version,body FROM methods WHERE status='published' ORDER BY id LIMIT ?",
        )
        .all(limit)) {
        scanned.methods++;
        const method = parsed<Method>(row.body);
        if (!method?.testedAt) continue;
        const tested = Date.parse(method.testedAt);
        if (!Number.isFinite(tested) || timestamp - tested <= ninetyDays)
          continue;
        found({
          kind: "stale_test",
          entityType: "method",
          entityId: String(row.id),
          severity: "warning",
          title: "方法实测已超过 90 天",
          detail:
            "请检查当前版本、套餐与步骤是否仍然成立；扫描不会自动把历史结果套到新版本，也不会自动发起复测。",
          fingerprint: { version: row.version, testedAt: method.testedAt },
          facts: {
            methodVersion: Number(row.version),
            testedAt: method.testedAt,
            thresholdDays: 90,
            referenceAt: iso,
          },
        });
      }
    const runRows = db()
      .prepare(
        "SELECT id,suite_id,suite_version,candidate_id,body FROM eval_runs WHERE environment=? AND origin=? AND review_status='confirmed' ORDER BY updated_at DESC LIMIT ?",
      )
      .all(
        environment,
        environment === "fixture" ? "demo_fixture" : "first_party_test",
        limit,
      );
    for (const row of runRows) {
      scanned.runs++;
      const run = parsed<EvaluationRun>(row.body);
      if (!run?.endedAt) continue;
      const ended = Date.parse(run.endedAt);
      if (!Number.isFinite(ended) || timestamp - ended <= ninetyDays) continue;
      found({
        kind: "stale_test",
        entityType: "eval_run",
        entityId: String(row.id),
        severity: "warning",
        title: "运行证据已超过 90 天",
        detail: "保留历史运行记录，人工判断需要局部复测还是完整重测。",
        fingerprint: { endedAt: run.endedAt, suiteVersion: row.suite_version },
        facts: {
          suiteId: row.suite_id,
          suiteVersion: row.suite_version,
          candidateId: row.candidate_id,
          endedAt: run.endedAt,
          thresholdDays: 90,
          referenceAt: iso,
        },
      });
    }
    for (const row of db()
      .prepare(
        "SELECT id,sha256,path,expires_at,deleted_at,public FROM evidence_assets WHERE environment=? ORDER BY created_at DESC LIMIT ?",
      )
      .all(environment, limit)) {
      scanned.assets++;
      let failure: string | null = null;
      if (row.deleted_at) failure = "deleted";
      else if (
        row.expires_at &&
        Date.parse(String(row.expires_at)) <= timestamp
      )
        failure = "expired";
      else
        try {
          if (
            createHash("sha256")
              .update(readFileSync(String(row.path)))
              .digest("hex") !== row.sha256
          )
            failure = "hash_mismatch";
        } catch {
          failure = "file_unavailable";
        }
      if (!failure) continue;
      found({
        kind: "evidence_unavailable",
        entityType: "evidence_asset",
        entityId: String(row.id),
        severity: row.public ? "critical" : "warning",
        title:
          failure === "expired"
            ? "证据已到保留期限"
            : failure === "deleted"
              ? "证据记录已撤下"
              : "证据文件需要核查",
        detail:
          "证据当前不可用。请核查受影响结论、许可及保留期限；此待办不删除文件、不改写历史评分。",
        fingerprint: {
          failure,
          sha256: row.sha256,
          expiresAt: row.expires_at,
          deletedAt: row.deleted_at,
        },
        facts: {
          reason: failure,
          expectedHash: row.sha256,
          expiresAt: row.expires_at ?? null,
          wasPublic: Boolean(row.public),
        },
      });
    }
    const latestJobs = new Map<string, Record<string, unknown>>();
    for (const row of db()
      .prepare(
        "SELECT id,status,payload,error,updated_at FROM jobs WHERE kind='ingestion' AND environment=? ORDER BY updated_at DESC,id DESC LIMIT ?",
      )
      .all(environment, limit)) {
      const payload = parsed<Record<string, unknown>>(row.payload);
      if (
        typeof payload?.sourceId === "string" &&
        !latestJobs.has(payload.sourceId)
      )
        latestJobs.set(payload.sourceId, row);
    }
    for (const row of db()
      .prepare("SELECT id,body,updated_at FROM sources ORDER BY id LIMIT ?")
      .all(limit)) {
      scanned.sources++;
      const source = parsed<Source>(row.body);
      if (!source) continue;
      const job = latestJobs.get(String(row.id));
      const failedJob = job?.status === "failed";
      const unhealthy =
        environment === "live" &&
        ["failed", "error", "unavailable", "timeout", "offline"].includes(
          source.health,
        );
      if (!failedJob && !unhealthy) continue;
      found({
        kind: "source_failure",
        entityType: "source",
        entityId: String(row.id),
        severity: "warning",
        title: "来源采集或健康状态异常",
        detail:
          "保留上次有效内容。人工核对来源权限、访问方式及失败原因，再决定重试；不把失败时间记作最新验证时间。",
        fingerprint: failedJob
          ? { jobId: job!.id, status: job!.status }
          : { health: source.health, updatedAt: row.updated_at },
        facts: {
          sourceName: source.name,
          health: source.health,
          jobId: failedJob ? job!.id : null,
          errorCode: failedJob ? sourceErrorCode(job!.error) : null,
        },
      });
    }
    if (environment === "live") {
      const changes = tableExists("catalog_changes")
        ? db()
            .prepare(
              "SELECT * FROM catalog_changes c WHERE NOT EXISTS(SELECT 1 FROM maintenance_scan_state s WHERE s.key='catalog_change:'||c.id) ORDER BY created_at,id LIMIT ?",
            )
            .all(limit)
        : [];
      const eventProducts = new Set(
        changes.flatMap(
          (row) =>
            parsed<{ affectedProductIds?: string[] }>(row.body)
              ?.affectedProductIds ?? [],
        ),
      );
      for (const product of db()
        .prepare("SELECT id,name FROM products ORDER BY id LIMIT ?")
        .all(limit)) {
        scanned.products++;
        const productId = String(product.id),
          key = `configuration:${productId}`,
          snapshot = configurationSnapshot(productId),
          currentHash = hash(snapshot);
        const old = db()
          .prepare(
            "SELECT value,updated_at FROM maintenance_scan_state WHERE key=?",
          )
          .get(key);
        const previous = old
          ? parsed<{
              hash: string;
              snapshot: ReturnType<typeof configurationSnapshot>;
            }>(old.value)
          : null;
        if (
          previous &&
          previous.hash !== currentHash &&
          !eventProducts.has(productId)
        ) {
          const changedSections = Object.keys(snapshot).filter(
            (section) =>
              hash(snapshot[section as keyof typeof snapshot]) !==
              hash(previous.snapshot[section as keyof typeof snapshot]),
          );
          found({
            kind: "configuration_change",
            entityType: "product",
            entityId: productId,
            severity: "warning",
            title: "产品、模型或套餐配置发生变化",
            detail:
              "先识别受影响的方法与协议，再决定复测范围；配置变化本身不是新的实测结果。",
            fingerprint: {
              before: previous.hash,
              after: currentHash,
              baselineAt: old!.updated_at,
            },
            facts: {
              productName: product.name,
              changedSections,
              beforeHash: previous.hash,
              afterHash: currentHash,
              methodIds: db()
                .prepare(
                  "SELECT method_id FROM method_products WHERE product_id=? ORDER BY method_id",
                )
                .all(productId)
                .map((r) => String(r.method_id)),
              suiteIds: db()
                .prepare(
                  "SELECT DISTINCT suite_id FROM candidates WHERE product_id=? ORDER BY suite_id",
                )
                .all(productId)
                .map((r) => String(r.suite_id)),
            },
          });
        }
        db()
          .prepare(
            "INSERT INTO maintenance_scan_state(key,value,updated_at) VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at",
          )
          .run(key, JSON.stringify({ hash: currentHash, snapshot }), iso);
      }
      for (const row of changes) {
        scanned.changes++;
        const change = parsed<{
          affectedProductIds?: string[];
          reason?: string;
        }>(row.body);
        found({
          kind: "configuration_change",
          entityType: String(row.kind),
          entityId: String(row.entity_id),
          severity: "warning",
          title: "目录版本变更需要影响核查",
          detail:
            "登记的模型、版本或套餐配置已变更。请核对受影响产品及历史评测；不会自动发起外部调用。",
          fingerprint: { changeId: row.id },
          facts: {
            changeId: row.id,
            fromVersion: row.from_version ?? null,
            toVersion: row.to_version ?? null,
            productIds: change?.affectedProductIds ?? [],
            reason: change?.reason ?? "目录记录已变更，具体影响待人工核对",
          },
        });
        db()
          .prepare(
            "INSERT OR IGNORE INTO maintenance_scan_state(key,value,updated_at) VALUES(?,?,?)",
          )
          .run(
            `catalog_change:${row.id}`,
            JSON.stringify({ observed: true }),
            iso,
          );
      }
    }
    audit(actor.id, "maintenance.scan", "maintenance", environment, null, {
      created,
      conditions,
      scanned,
      referenceAt: iso,
    });
  });
  return {
    created,
    conditions,
    scanned,
    scannedAt: iso,
    environment,
    limit,
    items: listMaintenanceItems(actor, {
      environment,
      status: "pending",
      limit: Math.min(limit, 500),
    }),
  };
}

export function listMaintenanceItems(
  actor: User,
  filters: {
    status?: MaintenanceStatus | "pending" | "all";
    kind?: MaintenanceKind;
    environment?: "live" | "fixture";
    limit?: number;
    offset?: number;
  } = {},
) {
  assertEditorActor(actor);
  const status = filters.status ?? "pending",
    limit = filters.limit ?? 100,
    offset = filters.offset ?? 0;
  assert(
    ["open", "acknowledged", "resolved", "pending", "all"].includes(status) &&
      Number.isInteger(limit) &&
      limit >= 1 &&
      limit <= 500 &&
      Number.isInteger(offset) &&
      offset >= 0,
    422,
    "INVALID_MAINTENANCE_FILTER",
    "待办筛选条件不合法。",
  );
  const where: string[] = [],
    values: (string | number)[] = [];
  if (status === "pending") where.push("status IN('open','acknowledged')");
  else if (status !== "all") {
    where.push("status=?");
    values.push(status);
  }
  if (filters.kind) {
    assert(
      [
        "stale_test",
        "evidence_unavailable",
        "configuration_change",
        "source_failure",
      ].includes(filters.kind),
      422,
      "INVALID_MAINTENANCE_FILTER",
      "待办类型不合法。",
    );
    where.push("kind=?");
    values.push(filters.kind);
  }
  if (filters.environment) {
    assert(
      ["live", "fixture"].includes(filters.environment),
      422,
      "INVALID_MAINTENANCE_FILTER",
      "环境不合法。",
    );
    where.push("environment=?");
    values.push(filters.environment);
  }
  return db()
    .prepare(
      `SELECT * FROM maintenance_items ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY last_seen_at DESC,id LIMIT ? OFFSET ?`,
    )
    .all(...values, limit, offset)
    .map(itemFrom);
}

export function transitionMaintenance(
  actor: User,
  id: string,
  input: { status: MaintenanceStatus; reason: string; expectedVersion: number },
) {
  assertEditorActor(actor, true);
  const parsedInput = z
    .object({
      status: z.enum(["open", "acknowledged", "resolved"]),
      reason: z.string().trim().min(5).max(2000),
      expectedVersion: z.number().int().positive(),
    })
    .strict()
    .safeParse(input);
  assert(
    parsedInput.success,
    422,
    "INVALID_MAINTENANCE_ACTION",
    "请选择状态，并填写至少五个字符的处理理由与当前版本。",
  );
  return transaction(() => {
    const old = db()
      .prepare("SELECT * FROM maintenance_items WHERE id=?")
      .get(id);
    assert(old, 404, "NOT_FOUND", "待办不存在。");
    const data = parsedInput.data;
    assert(
      Number(old.version) === data.expectedVersion,
      409,
      "VERSION_CONFLICT",
      "待办已被更新，请刷新后重试。",
    );
    assert(
      old.status !== data.status,
      409,
      "STATE_UNCHANGED",
      "待办已经处于该状态，无需重复确认。",
    );
    const time = now(),
      version = Number(old.version) + 1;
    db()
      .prepare(
        "UPDATE maintenance_items SET status=?,version=?,actor_id=?,disposition_reason=?,updated_at=? WHERE id=? AND version=?",
      )
      .run(
        data.status,
        version,
        actor.id,
        data.reason,
        time,
        id,
        data.expectedVersion,
      );
    db()
      .prepare("INSERT INTO maintenance_events VALUES(?,?,?,?,?,?,?,?,?)")
      .run(
        randomUUID(),
        id,
        String(old.status),
        data.status,
        Number(old.version),
        version,
        actor.id,
        data.reason,
        time,
      );
    audit(
      actor.id,
      `maintenance.${data.status}`,
      "maintenance_item",
      id,
      { status: old.status, version: old.version },
      { status: data.status, version, reason: data.reason },
    );
    return itemFrom(
      db().prepare("SELECT * FROM maintenance_items WHERE id=?").get(id)!,
    );
  });
}
