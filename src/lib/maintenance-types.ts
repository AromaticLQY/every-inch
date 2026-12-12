/** Shared DTOs only: safe for client type imports without server/database code. */
export type MaintenanceKind =
  | "stale_test"
  | "evidence_unavailable"
  | "configuration_change"
  | "source_failure";
export type MaintenanceStatus = "open" | "acknowledged" | "resolved";
export interface MaintenanceItem {
  id: string;
  kind: MaintenanceKind;
  entityType: string;
  entityId: string;
  environment: "live" | "fixture";
  severity: "notice" | "warning" | "critical";
  title: string;
  detail: string;
  facts: Record<string, unknown>;
  status: MaintenanceStatus;
  version: number;
  actorId: string | null;
  dispositionReason: string | null;
  firstSeenAt: string;
  lastSeenAt: string;
  updatedAt: string;
}
export interface MaintenanceScanResult {
  created: number;
  conditions: number;
  scanned: {
    methods: number;
    runs: number;
    assets: number;
    sources: number;
    products: number;
    changes: number;
  };
  scannedAt: string;
  environment: "live" | "fixture";
  limit: number;
  items: MaintenanceItem[];
}
export type CostKind = "subscription" | "per_run" | "tool" | "amortized";
export type Measurement = "actual" | "estimate" | "unknown";
export interface CostInput {
  runId: string;
  kind: CostKind;
  measurement: Measurement;
  amount: number | null;
  currency: string;
  occurredAt: string;
  basis: string;
  sourceAssetId?: string | null;
  sourceUrl?: string | null;
  periodStart?: string | null;
  periodEnd?: string | null;
  allocation?: string | null;
  idempotencyKey: string;
}
export interface CostRecord {
  id: string;
  runId: string;
  environment: "live" | "fixture";
  kind: CostKind;
  measurement: Measurement;
  amount: number | null;
  currency: string;
  occurredAt: string;
  basis: string;
  sourceAssetId: string | null;
  sourceUrl: string | null;
  periodStart: string | null;
  periodEnd: string | null;
  allocation: string | null;
  status: "active" | "void";
  version: number;
  actorId: string;
  idempotencyKey: string;
  voidReason: string | null;
  voidActorId: string | null;
  createdAt: string;
  updatedAt: string;
}
export interface LaborInput {
  runId: string;
  stage: "setup" | "operate" | "revise" | "review" | "wait";
  scope?: "one_time" | "per_run";
  measurement: Measurement;
  minutes: number | null;
  occurredAt: string;
  basis: string;
  idempotencyKey: string;
}
export interface LaborRecord {
  id: string;
  runId: string;
  environment: "live" | "fixture";
  stage: LaborInput["stage"];
  scope: "one_time" | "per_run";
  measurement: Measurement;
  minutes: number | null;
  occurredAt: string;
  basis: string;
  actorId: string;
  idempotencyKey: string;
  createdAt: string;
}
