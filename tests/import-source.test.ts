import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { canonicalReleaseUrl, importSourcePacket, runImportCli } from "../scripts/import-source.ts";

const packet = JSON.parse(readFileSync(new URL("../fixtures/oss-autogen-release.json", import.meta.url), "utf8"));
const copy = () => structuredClone(packet);

test("actual observed OSS metadata becomes an unverified candidate, never a published Chinese item", () => {
  const result = importSourcePacket(copy(), [], "2026-11-01T09:30:00Z");
  assert.equal(result.stats.imported, 1);
  const item = result.file.candidates[0];
  assert.equal(item.originalTitle, "python-v0.7.5");
  assert.equal(item.publishedAt, "2025-09-30T06:18:26Z");
  assert.equal(item.stage, "needs_review"); assert.equal(item.publicationStatus, "draft"); assert.equal(item.verification, "unverified");
  assert.deepEqual(Object.values(item.checks), ["pending", "pending", "pending"]);
  assert.equal(item.license.code, "MIT"); assert.equal(item.license.content, "CC-BY-4.0");
  assert.match(item.contentHash, /^[a-f0-9]{64}$/);
});
test("identical records in one packet and repeated imports are idempotent even if fetchedAt changes", () => {
  const input = copy(); input.records.push(input.records[0]);
  const first = importSourcePacket(input);
  assert.equal(first.stats.imported, 1); assert.equal(first.stats.duplicates, 1);
  input.source.fetchedAt = "2026-11-02T09:00:00Z";
  const second = importSourcePacket(input, first.file.candidates);
  assert.equal(second.stats.imported, 0); assert.equal(second.stats.duplicates, 2);
  assert.equal(second.file.candidates[0].id, first.file.candidates[0].id);
});
test("source changes create an attributed revision, never silently overwrite the previous draft", () => {
  const first = importSourcePacket(copy());
  const revised = copy(); revised.records[0].excerpt = "Updated release metadata pending human review";
  const second = importSourcePacket(revised, first.file.candidates);
  assert.equal(second.file.candidates.length, 2);
  assert.equal(second.file.candidates[1].relation, "updated");
  assert.equal(second.file.candidates[1].previousCandidateId, first.file.candidates[0].id);
  assert.equal(second.file.candidates[0].excerpt, packet.records[0].excerpt);
});
test("canonicalization removes tracking and fragments but preserves meaningful parameters", () => {
  const base = packet.records[0].canonicalUrl;
  assert.equal(canonicalReleaseUrl(base + "?utm_source=x&fbclid=y#notes"), base);
  assert.equal(canonicalReleaseUrl(base + "?view=full&utm_medium=social"), base + "?view=full");
});
test("unknown sources, credential URLs, HTTP, internal hosts and unregistered paths are rejected", () => {
  for (const url of ["http://github.com/microsoft/autogen/releases/tag/python-v0.7.5", "https://127.0.0.1/releases/tag/python-v0.7.5", "https://github.com/other/project/releases/tag/v1", "https://user:password@github.com/microsoft/autogen/releases/tag/python-v0.7.5"]) {
    const input = copy(); input.records[0].originalUrl = url; assert.throws(() => importSourcePacket(input));
  }
  const input = copy(); input.source.id = "unknown-source"; assert.throws(() => importSourcePacket(input), /unknown source/);
});
test("canonical declarations cannot point at a different version or erase resource parameters", () => {
  const input = copy(); input.records[0].canonicalUrl = input.records[0].canonicalUrl.replace("0.7.5", "0.7.4");
  assert.throws(() => importSourcePacket(input), /canonical URL/);
  const next = copy(); next.records[0].originalUrl += "?view=full";
  assert.throws(() => importSourcePacket(next), /canonical URL/);
});
test("license changes and private drafts stop the import for manual review", () => {
  const input = copy(); input.source.license.content = "unknown"; assert.throws(() => importSourcePacket(input), /license needs review/);
  const draft = copy(); draft.records[0].draft = true; assert.throws(() => importSourcePacket(draft), /draft release/);
});
test("CLI writes one real candidate file, skips a second import and preserves old bytes on invalid input", () => {
  const dir = mkdtempSync(join(tmpdir(), "every-inch-import-"));
  try {
    const input = join(dir, "input.json"), output = join(dir, "candidates.json");
    writeFileSync(input, JSON.stringify(copy()));
    assert.equal(runImportCli(["--input", input, "--output", output]).imported, 1);
    assert.equal(runImportCli(["--input", input, "--output", output]).duplicates, 1);
    const before = readFileSync(output, "utf8");
    const broken = copy(); broken.records[0].publisher = "unknown"; writeFileSync(input, JSON.stringify(broken));
    assert.throws(() => runImportCli(["--input", input, "--output", output]));
    assert.equal(readFileSync(output, "utf8"), before);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
