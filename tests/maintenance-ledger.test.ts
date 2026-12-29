import test, { after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CATALOG } from "../content/catalog.ts";
import type { Method, User } from "../src/lib/domain.ts";
import { createUser } from "../src/server/auth.ts";
import { closeDatabase, db } from "../src/server/db.ts";
import { initializeCatalog } from "../src/server/repository.ts";
import { createAsset } from "../src/server/assets.ts";
import {
  createEvaluationJob,
  initializeRuns,
} from "../src/server/execution.ts";
import { enqueue } from "../src/server/queue.ts";
import { savePlan } from "../src/server/catalog-admin.ts";
import {
  listMaintenanceItems,
  scanMaintenance,
  transitionMaintenance,
} from "../src/server/maintenance.ts";
import {
  costTotals,
  laborTotals,
  listCosts,
  listLabor,
  recordCost,
  recordLabor,
  voidCost,
} from "../src/server/cost-ledger.ts";
import type { CostInput } from "../src/lib/maintenance-types.ts";

const directories: string[] = [];
let admin: User, editor: User, ordinary: User, root: string;
beforeEach((context) => {
  closeDatabase();
  root = mkdtempSync(join(tmpdir(), "every-inch-maintenance-"));
  directories.push(root);
  process.env.EVERY_INCH_DB_PATH = join(root, "db.sqlite");
  process.env.EVERY_INCH_ASSET_DIR = join(root, "assets");
  delete process.env.VERCEL;
  delete process.env.EVERY_INCH_READONLY_DEMO;
  initializeCatalog();
  admin = createUser(
    "admin@example.test",
    "maintenance-test-password",
    "维护管理员",
    "admin",
  );
  editor = createUser(
    "editor@example.test",
    "maintenance-test-password",
    "维护编辑",
    "editor",
  );
  ordinary = createUser(
    "user@example.test",
    "maintenance-test-password",
    "普通用户",
    "user",
  );
  context.mock.method(globalThis, "fetch", async () => {
    throw new Error(
      "Maintenance and cost tests must not contact external services.",
    );
  });
});
after(() => {
  closeDatabase();
  for (const path of directories)
    rmSync(path, { recursive: true, force: true });
});
function staleMethod() {
  const method = {
    ...CATALOG.methods[0],
    testedAt: new Date(Date.now() - 91 * 24 * 3600000).toISOString(),
  } satisfies Method;
  db()
    .prepare("UPDATE methods SET body=? WHERE id=?")
    .run(JSON.stringify(method), method.id);
  return method;
}
function fixtureRun() {
  const suite = CATALOG.suites[0];
  const job = createEvaluationJob(admin, {
    suiteId: suite.id,
    candidateIds: [suite.candidates[0].id],
    caseIds: [suite.cases[0].id],
    repetitions: 1,
    environment: "fixture",
    mode: "manual",
    idempotencyKey: "ledger-fixture-run",
  });
  return initializeRuns(job)[0];
}
function cost(runId: string, patch: Partial<CostInput> = {}): CostInput {
  return {
    runId,
    kind: "per_run",
    measurement: "unknown",
    amount: null,
    currency: "USD",
    occurredAt: "2026-11-01",
    basis: "操作者尚未取得此次账单，仅记录未知状态。",
    idempotencyKey: "cost-unknown-001",
    ...patch,
  };
}

test("maintenance uses actual persisted editor identity and rejects read-only writes", () => {
  assert.throws(() => scanMaintenance(ordinary), /编辑或管理员/);
  assert.throws(
    () => scanMaintenance({ ...ordinary, role: "admin" }),
    /编辑或管理员/,
  );
  assert.throws(
    () => listMaintenanceItems({ ...ordinary, role: "editor" }),
    /编辑或管理员/,
  );
  process.env.EVERY_INCH_READONLY_DEMO = "1";
  assert.throws(() => scanMaintenance(admin), /写入已关闭/);
  delete process.env.EVERY_INCH_READONLY_DEMO;
});
test("untested is not stale; stale scans deduplicate and never enqueue automatic reruns", () => {
  assert.equal(scanMaintenance(admin).created, 0);
  const method = staleMethod();
  const jobsBefore = db().prepare("SELECT count(*) count FROM jobs").get();
  const first = scanMaintenance(admin);
  assert.equal(first.created, 1);
  assert.equal(first.items[0].entityId, method.id);
  assert.equal(first.items[0].kind, "stale_test");
  const next = scanMaintenance(admin);
  assert.equal(next.created, 0);
  assert.equal(next.items[0].id, first.items[0].id);
  assert.deepEqual(
    db().prepare("SELECT count(*) count FROM jobs").get(),
    jobsBefore,
  );
  assert.equal(
    JSON.parse(
      String(
        db().prepare("SELECT body FROM methods WHERE id=?").get(method.id)
          ?.body,
      ),
    ).testedAt,
    method.testedAt,
  );
});
test("acknowledge/resolve require reasons and versions; rescans do not silently reopen a disposition", () => {
  staleMethod();
  const item = scanMaintenance(admin).items[0];
  assert.throws(
    () =>
      transitionMaintenance(editor, item.id, {
        status: "acknowledged",
        reason: "短",
        expectedVersion: 1,
      }),
    /五个字符/,
  );
  const acknowledged = transitionMaintenance(editor, item.id, {
    status: "acknowledged",
    reason: "已领取，准备核对当前工具版本。",
    expectedVersion: 1,
  });
  assert.equal(acknowledged.version, 2);
  assert.equal(acknowledged.actorId, editor.id);
  assert.throws(
    () =>
      transitionMaintenance(admin, item.id, {
        status: "resolved",
        reason: "已人工核对旧记录保留历史。",
        expectedVersion: 1,
      }),
    /已被更新/,
  );
  const resolved = transitionMaintenance(admin, item.id, {
    status: "resolved",
    reason: "已人工核对，旧版本仅保留历史用途。",
    expectedVersion: 2,
  });
  assert.equal(resolved.status, "resolved");
  assert.equal(scanMaintenance(admin).created, 0);
  assert.equal(listMaintenanceItems(admin, { kind: "stale_test" }).length, 0);
  const history = db()
    .prepare(
      "SELECT * FROM maintenance_events WHERE item_id=? ORDER BY to_version",
    )
    .all(item.id);
  assert.equal(history.length, 2);
  assert.throws(
    () =>
      db()
        .prepare(
          "UPDATE maintenance_events SET reason='篡改历史理由' WHERE id=?",
        )
        .run(String(history[0].id)),
    /immutable/,
  );
});
test("evidence expiry and damage create fixture-isolated todos without changing run scores", () => {
  const run = fixtureRun(),
    body = String(
      db().prepare("SELECT body FROM eval_runs WHERE id=?").get(run.id)?.body,
    );
  const metadata = {
    filename: "fixture.txt",
    mime: "text/plain",
    environment: "fixture" as const,
    origin: "demo_fixture" as const,
    license: "Original synthetic software-test material",
    redacted: true,
  };
  const expired = createAsset(
    admin,
    new TextEncoder().encode("Synthetic expiry test"),
    metadata,
  );
  const damaged = createAsset(
    admin,
    new TextEncoder().encode("Synthetic integrity test"),
    metadata,
  );
  db()
    .prepare("UPDATE evidence_assets SET expires_at=? WHERE id=?")
    .run("2020-01-01T00:00:00.000Z", expired.id);
  writeFileSync(
    String(
      db()
        .prepare("SELECT path FROM evidence_assets WHERE id=?")
        .get(damaged.id)?.path,
    ),
    "changed test bytes",
  );
  assert.equal(scanMaintenance(admin, { environment: "live" }).created, 0);
  const result = scanMaintenance(admin, { environment: "fixture" });
  assert.equal(result.created, 2);
  assert.deepEqual(
    new Set(result.items.map((item) => item.facts.reason)),
    new Set(["expired", "hash_mismatch"]),
  );
  assert.equal(scanMaintenance(admin, { environment: "fixture" }).created, 0);
  assert.equal(
    String(
      db().prepare("SELECT body FROM eval_runs WHERE id=?").get(run.id)?.body,
    ),
    body,
  );
});
test("a catalog plan event yields one explainable todo, not a duplicate hash-change todo", () => {
  scanMaintenance(admin);
  const product = CATALOG.products[0];
  const version = db()
    .prepare(
      "SELECT id FROM product_versions WHERE product_id=? ORDER BY created_at,id LIMIT 1",
    )
    .get(product.id)!;
  savePlan(editor, {
    productId: product.id,
    productVersionId: String(version.id),
    planKey: "maintenance-test-plan",
    displayName: "软件测试套餐",
    status: "unresolved",
    pricingText: "金额与当前可用性未知，不作价格承诺",
    amount: null,
    currency: null,
    billingPeriod: "unknown",
    billingUnit: null,
    freeTier: null,
    sourceId: null,
    sourceUrl: null,
    checkedAt: null,
    validFrom: null,
    validTo: null,
    expectedVersion: 0,
    reason: "仅验证套餐变更提醒的软件测试。",
  });
  const scan = scanMaintenance(admin);
  assert.equal(scan.created, 1);
  assert.equal(scan.items[0].kind, "configuration_change");
  assert.deepEqual(scan.items[0].facts.productIds, [product.id]);
  assert.equal(scanMaintenance(admin).created, 0);
});
test("configuration snapshot changes outside catalog events are still detected", () => {
  scanMaintenance(admin);
  const product = CATALOG.products[0];
  db()
    .prepare("INSERT INTO product_versions VALUES(?,?,?,?,?)")
    .run(
      product.id + "-maintenance-version",
      product.id,
      "maintenance-test-version",
      JSON.stringify({ ...product, setup: "测试中改变了设置条件" }),
      new Date().toISOString(),
    );
  const scan = scanMaintenance(admin);
  assert.equal(scan.created, 1);
  assert.deepEqual(scan.items[0].facts.changedSections, ["productVersions"]);
  assert.equal(scanMaintenance(admin).created, 0);
});
test("failed sources keep prior metadata and never copy raw dependency secrets into todos", () => {
  const source = CATALOG.sources[0],
    before = String(
      db().prepare("SELECT body FROM sources WHERE id=?").get(source.id)?.body,
    );
  const job = enqueue(
    "ingestion",
    "fixture",
    { sourceId: source.id, url: source.url },
    "maintenance-source-failure",
    admin,
  );
  db()
    .prepare("UPDATE jobs SET status='failed',error=? WHERE id=?")
    .run("secret-provider-token raw private input", job.id);
  const scan = scanMaintenance(editor, { environment: "fixture" });
  assert.equal(scan.created, 1);
  assert.equal(scan.items[0].kind, "source_failure");
  assert.equal(scan.items[0].facts.errorCode, "INGESTION_FAILED");
  assert.equal(
    JSON.stringify(scan.items).includes("secret-provider-token"),
    false,
  );
  assert.equal(
    String(
      db().prepare("SELECT body FROM sources WHERE id=?").get(source.id)?.body,
    ),
    before,
  );
});
test("costs distinguish unknown, explicit zero, estimates, kinds and currencies without changing run costs", () => {
  const run = fixtureRun(),
    snapshot = String(
      db().prepare("SELECT body FROM eval_runs WHERE id=?").get(run.id)?.body,
    );
  const unknown = recordCost(admin, cost(run.id));
  assert.equal(unknown.amount, null);
  const zero = recordCost(
    admin,
    cost(run.id, {
      measurement: "actual",
      amount: 0,
      basis: "操作者提供的软件测试零费用记录。",
      idempotencyKey: "cost-actual-zero",
    }),
  );
  assert.equal(zero.amount, 0);
  recordCost(
    editor,
    cost(run.id, {
      kind: "tool",
      measurement: "estimate",
      amount: 1.5,
      currency: "CNY",
      basis: "操作者提供的预估值，尚未产生实际账单。",
      idempotencyKey: "cost-tool-estimate",
    }),
  );
  const totals = costTotals(admin, run.id);
  assert.equal(totals.length, 3);
  assert.equal(
    totals.find((item) => item.measurement === "unknown")?.amount,
    null,
  );
  assert.equal(totals.find((item) => item.measurement === "actual")?.amount, 0);
  assert.equal(
    String(
      db().prepare("SELECT body FROM eval_runs WHERE id=?").get(run.id)?.body,
    ),
    snapshot,
  );
  assert.equal(listCosts(editor, { runId: run.id }).length, 3);
  assert.throws(() => listCosts(ordinary), /编辑或管理员/);
});
test("cost validation blocks invented zero, negative bills, invalid periods and actual amortization", () => {
  const run = fixtureRun();
  for (const patch of [
    { amount: 0 },
    { measurement: "actual" as const, amount: null },
    { measurement: "actual" as const, amount: -1 },
    { currency: "AAA" },
    { kind: "amortized" as const, measurement: "actual" as const, amount: 1 },
    { kind: "amortized" as const, measurement: "estimate" as const, amount: 1 },
    {
      kind: "subscription" as const,
      measurement: "actual" as const,
      amount: 10,
    },
    { occurredAt: "2026-02-31" },
    { occurredAt: "2026-02-31T12:00:00Z" },
    { occurredAt: "2026-11-01T12:00:00" },
  ])
    assert.throws(
      () => recordCost(admin, cost(run.id, patch)),
      /费用记录不完整/,
    );
  const subscription = recordCost(
    admin,
    cost(run.id, {
      kind: "subscription",
      measurement: "actual",
      amount: 10,
      periodStart: "2026-11-01",
      periodEnd: "2026-11-30",
      idempotencyKey: "cost-subscription-test",
    }),
  );
  assert.equal(subscription.amount, 10);
  const amortized = recordCost(
    admin,
    cost(run.id, {
      kind: "amortized",
      measurement: "estimate",
      amount: 1,
      allocation: "操作者假定本期十次使用，均摊仅为估计。",
      idempotencyKey: "cost-amortization-test",
    }),
  );
  assert.equal(amortized.measurement, "estimate");
});
test("cost idempotency and guarded void preserve original facts and audit", () => {
  const run = fixtureRun(),
    input = cost(run.id),
    record = recordCost(editor, input);
  assert.equal(recordCost(editor, input).id, record.id);
  assert.equal(listCosts(admin, { runId: run.id }).length, 1);
  assert.throws(
    () =>
      recordCost(editor, {
        ...input,
        basis: "同一幂等键却修改了费用记录的依据。",
      }),
    /幂等键/,
  );
  assert.throws(
    () =>
      voidCost(admin, record.id, {
        expectedVersion: 2,
        reason: "测试中发现录入依据不适用。",
      }),
    /已变化/,
  );
  const cancelled = voidCost(admin, record.id, {
    expectedVersion: 1,
    reason: "测试中发现录入依据不适用，保留历史作废。",
  });
  assert.equal(cancelled.status, "void");
  assert.equal(cancelled.amount, null);
  assert.equal(cancelled.version, 2);
  assert.equal(costTotals(admin, run.id).length, 0);
  assert.equal(
    db()
      .prepare("SELECT count(*) count FROM audit_logs WHERE action='cost.void'")
      .get()?.count,
    1,
  );
});
test("time records keep one-time setup, per-run work and execution waiting separate", () => {
  const run = fixtureRun(),
    base = {
      runId: run.id,
      measurement: "actual" as const,
      minutes: 3,
      occurredAt: "2026-11-01",
      basis: "操作者提供的本地软件测试时间记录。",
    };
  const setup = recordLabor(editor, {
    ...base,
    stage: "setup",
    idempotencyKey: "time-setup-test",
  });
  assert.equal(setup.scope, "one_time");
  recordLabor(editor, {
    ...base,
    stage: "operate",
    idempotencyKey: "time-operation-test",
  });
  recordLabor(editor, {
    ...base,
    stage: "wait",
    minutes: 8,
    idempotencyKey: "time-waiting-test",
  });
  recordLabor(editor, {
    ...base,
    stage: "review",
    measurement: "unknown",
    minutes: null,
    idempotencyKey: "time-review-unknown",
  });
  const totals = laborTotals(admin, run.id);
  assert.equal(totals.length, 4);
  assert.equal(
    totals.find((item) => item.stage === "wait")?.isHumanWork,
    false,
  );
  assert.equal(totals.find((item) => item.stage === "review")?.minutes, null);
  assert.equal(listLabor(editor, { runId: run.id }).length, 4);
  assert.throws(
    () =>
      recordLabor(admin, {
        ...base,
        stage: "setup",
        scope: "per_run",
        idempotencyKey: "time-bad-setup",
      }),
    /分别记录/,
  );
  assert.throws(
    () =>
      recordLabor(admin, {
        ...base,
        stage: "wait",
        measurement: "unknown",
        minutes: 0,
        idempotencyKey: "time-bad-unknown",
      }),
    /分别记录/,
  );
});
test("ledger environment is derived from its run and SQLite rejects mismatched/null money", () => {
  const run = fixtureRun();
  const liveAsset = createAsset(
    admin,
    new TextEncoder().encode("Synthetic private test billing record"),
    {
      filename: "cost.txt",
      mime: "text/plain",
      environment: "live",
      origin: "first_party_test",
      license: "Original software test fixture",
      redacted: true,
    },
  );
  assert.throws(
    () => recordCost(admin, cost(run.id, { sourceAssetId: liveAsset.id })),
    /环境不一致/,
  );
  assert.throws(
    () =>
      recordCost(
        admin,
        cost(run.id, {
          sourceUrl: "https://user:password@example.test/invoice",
        }),
      ),
    /不含凭证/,
  );
  const recorded = recordCost(admin, cost(run.id));
  assert.equal(recorded.environment, "fixture");
  assert.throws(
    () =>
      db()
        .prepare("UPDATE cost_records SET amount=0 WHERE id=?")
        .run(recorded.id),
    /CHECK/,
  );
  assert.throws(
    () => recordCost({ ...ordinary, role: "admin" }, cost(run.id)),
    /编辑或管理员/,
  );
});
