import { createHash, randomUUID } from "node:crypto";
import { readFileSync, existsSync, mkdirSync, writeFileSync, renameSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 256 * 1024;
const SOURCE = { id: "src-autogen-releases", repository: "microsoft/autogen" } as const;
const TRACKING_KEYS = new Set(["fbclid", "gclid"]);

export interface SourceLicense {
  content: "CC-BY-4.0"; code: "MIT"; contentUrl: string; codeUrl: string;
  contentBlobSha: string; codeBlobSha: string; attribution: string; note: string;
}
export interface SourcePacket {
  schemaVersion: 1;
  source: { id: string; kind: "github_release"; repository: string; url: string; apiUrl: string; fetchedAt: string; license: SourceLicense };
  records: { externalId: string; originalTitle: string; originalUrl: string; canonicalUrl?: string; publisher: string; language: string; publishedAt: string; updatedAt: string; tag: string; excerpt: string; draft: boolean; prerelease: boolean }[];
}
export interface ImportedCandidate {
  id: string; sourceId: string; externalId: string; canonicalUrl: string; originalUrl: string;
  originalTitle: string; publisher: string; originalLanguage: string; publishedAt: string; sourceUpdatedAt: string;
  discoveredAt: string; fetchedAt: string; contentHash: string; excerpt: string; tag: string;
  attribution: string; license: SourceLicense; stage: "needs_review"; publicationStatus: "draft";
  verification: "unverified"; evidenceOrigin: "vendor_claim";
  checks: { taskRelevance: "pending"; chineseTranslation: "pending"; chineseTitle: "pending" };
  relation: "new" | "updated"; previousCandidateId: string | null;
}
export interface CandidateFile { schemaVersion: 1; candidates: ImportedCandidate[]; }

function object(value: unknown, label: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(`${label} must be an object`);
  return value as Record<string, unknown>;
}
function text(value: unknown, label: string, max = 300): string {
  if (typeof value !== "string" || !value.trim() || value.length > max) throw new Error(`${label} is missing or too long`);
  return value;
}
function timestamp(value: unknown, label: string): string {
  const result = text(value, label, 40);
  if (!/^\d{4}-\d{2}-\d{2}T/.test(result) || !Number.isFinite(Date.parse(result))) throw new Error(`${label} must be an ISO timestamp`);
  return result;
}
function trustedUrl(value: unknown, label: string, host: string): URL {
  const url = new URL(text(value, label, 2048));
  if (url.protocol !== "https:" || url.hostname !== host || url.username || url.password || url.port) throw new Error(`${label} must use the allowed HTTPS host`);
  return url;
}

/** Remove known tracking only; preserve query parameters that may affect meaning. No network request is made. */
export function canonicalReleaseUrl(value: unknown): string {
  const url = trustedUrl(value, "release URL", "github.com");
  if (!/^\/microsoft\/autogen\/releases\/tag\/[^/]+$/.test(url.pathname)) throw new Error("release URL is outside the registered source path");
  for (const key of [...url.searchParams.keys()]) if (/^utm_/i.test(key) || TRACKING_KEYS.has(key.toLowerCase())) url.searchParams.delete(key);
  url.hash = "";
  return url.href;
}

export function validatePacket(input: unknown): SourcePacket {
  const packet = object(input, "packet"), source = object(packet.source, "source"), license = object(source.license, "license");
  if (packet.schemaVersion !== 1 || source.id !== SOURCE.id || source.kind !== "github_release" || source.repository !== SOURCE.repository) throw new Error("unknown source or schema version");
  if (trustedUrl(source.url, "source URL", "github.com").href !== "https://github.com/microsoft/autogen") throw new Error("source URL mismatch");
  const endpoint = trustedUrl(source.apiUrl, "source API URL", "api.github.com");
  if (endpoint.href !== "https://api.github.com/repos/microsoft/autogen/releases/latest") throw new Error("source API path mismatch");
  timestamp(source.fetchedAt, "fetchedAt");
  if (license.content !== "CC-BY-4.0" || license.code !== "MIT") throw new Error("license needs review for this source");
  for (const [key, suffix] of [["contentUrl", "LICENSE"], ["codeUrl", "LICENSE-CODE"]] as const) {
    if (trustedUrl(license[key], key, "github.com").href !== `https://github.com/microsoft/autogen/blob/main/${suffix}`) throw new Error(`${key} mismatch`);
  }
  for (const key of ["contentBlobSha", "codeBlobSha"] as const) if (!/^[a-f0-9]{40}$/.test(text(license[key], key, 40))) throw new Error(`${key} must preserve the source blob SHA`);
  text(license.attribution, "attribution"); text(license.note, "license note", 1000);
  if (!Array.isArray(packet.records) || packet.records.length > 50) throw new Error("records must contain at most 50 entries");
  for (const [index, value] of packet.records.entries()) {
    const row = object(value, `record ${index}`);
    text(row.externalId, "externalId", 80); text(row.originalTitle, "originalTitle", 300); text(row.publisher, "publisher", 120);
    if (row.publisher !== SOURCE.repository) throw new Error("publisher mismatch");
    text(row.language, "language", 20); text(row.tag, "tag", 100); text(row.excerpt, "excerpt", 700);
    timestamp(row.publishedAt, "publishedAt"); timestamp(row.updatedAt, "updatedAt");
    const canonical = canonicalReleaseUrl(row.originalUrl);
    if (row.canonicalUrl !== undefined && canonicalReleaseUrl(row.canonicalUrl) !== canonical) throw new Error("canonical URL changes resource meaning");
    if (decodeURIComponent(new URL(canonical).pathname.split("/").at(-1)!) !== row.tag) throw new Error("release tag and URL disagree");
    if (typeof row.draft !== "boolean" || typeof row.prerelease !== "boolean") throw new Error("draft/prerelease flags are required");
    if (row.draft) throw new Error("private/draft release cannot be imported by this public source");
  }
  return packet as unknown as SourcePacket;
}

export function importSourcePacket(input: unknown, existing: ImportedCandidate[] = [], discoveredAt = new Date().toISOString()) {
  const packet = validatePacket(input);
  timestamp(discoveredAt, "discoveredAt");
  const candidates = [...existing];
  let imported = 0, duplicates = 0;
  for (const row of packet.records) {
    const canonicalUrl = canonicalReleaseUrl(row.originalUrl);
    const contentHash = createHash("sha256").update(JSON.stringify({ sourceId: packet.source.id, canonicalUrl, title: row.originalTitle, excerpt: row.excerpt, publishedAt: row.publishedAt, updatedAt: row.updatedAt, tag: row.tag })).digest("hex");
    const previous = candidates.filter((item) => item.sourceId === packet.source.id && item.canonicalUrl === canonicalUrl);
    if (previous.some((item) => item.contentHash === contentHash)) { duplicates++; continue; }
    const id = `import-${createHash("sha256").update(`${packet.source.id}:${canonicalUrl}:${contentHash}`).digest("hex").slice(0, 24)}`;
    candidates.push({
      id, sourceId: packet.source.id, externalId: row.externalId, canonicalUrl, originalUrl: row.originalUrl,
      originalTitle: row.originalTitle, publisher: row.publisher, originalLanguage: row.language,
      publishedAt: row.publishedAt, sourceUpdatedAt: row.updatedAt, discoveredAt, fetchedAt: packet.source.fetchedAt,
      contentHash, excerpt: row.excerpt, tag: row.tag, attribution: packet.source.license.attribution, license: { ...packet.source.license },
      stage: "needs_review", publicationStatus: "draft", verification: "unverified", evidenceOrigin: "vendor_claim",
      checks: { taskRelevance: "pending", chineseTranslation: "pending", chineseTitle: "pending" },
      relation: previous.length ? "updated" : "new", previousCandidateId: previous.at(-1)?.id ?? null,
    });
    imported++;
  }
  return { file: { schemaVersion: 1 as const, candidates }, stats: { received: packet.records.length, imported, duplicates, totalCandidates: candidates.length } };
}

function readJson(path: string): unknown {
  const input = readFileSync(path);
  if (input.byteLength > MAX_BYTES) throw new Error("input file exceeds 256 KiB");
  return JSON.parse(input.toString("utf8"));
}
function existingCandidates(value: unknown): ImportedCandidate[] {
  const file = object(value, "existing candidate file");
  if (file.schemaVersion !== 1 || !Array.isArray(file.candidates) || file.candidates.length > 1000) throw new Error("invalid existing candidate file");
  for (const entry of file.candidates) {
    const candidate = object(entry, "existing candidate");
    if (candidate.sourceId !== SOURCE.id || candidate.stage !== "needs_review" || candidate.publicationStatus !== "draft" || !/^[a-f0-9]{64}$/.test(text(candidate.contentHash, "contentHash", 64))) throw new Error("existing candidate is not an importer-owned draft");
    canonicalReleaseUrl(candidate.canonicalUrl); text(candidate.id, "id", 80);
  }
  return file.candidates as ImportedCandidate[];
}

export function runImportCli(args: string[]) {
  if (args.length !== 4 || args[0] !== "--input" || args[2] !== "--output") throw new Error("Usage: node --experimental-strip-types scripts/import-source.ts --input FILE --output FILE");
  const inputPath = resolve(args[1]), outputPath = resolve(args[3]);
  if (inputPath === outputPath) throw new Error("input and output paths must differ");
  const previous = existsSync(outputPath) ? existingCandidates(readJson(outputPath)) : [];
  const result = importSourcePacket(readJson(inputPath), previous);
  const serialized = JSON.stringify(result.file, null, 2) + "\n";
  if (Buffer.byteLength(serialized) > MAX_BYTES) throw new Error("candidate file exceeds 256 KiB; archive reviewed imports before continuing");
  mkdirSync(dirname(outputPath), { recursive: true });
  const temporary = `${outputPath}.${randomUUID()}.tmp`;
  try { writeFileSync(temporary, serialized, { mode: 0o600, flag: "wx" }); renameSync(temporary, outputPath); }
  finally { rmSync(temporary, { force: true }); }
  return { ...result.stats, stage: "needs_review", publicItemsCreated: 0, output: outputPath };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  try { console.log(JSON.stringify(runImportCli(process.argv.slice(2)))); }
  catch (error) { console.error(error instanceof Error ? error.message : "Import failed"); process.exitCode = 1; }
}
