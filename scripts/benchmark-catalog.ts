/** Local service microbenchmark: no network, browser, provider calls, or production data. */
import { performance } from 'node:perf_hooks';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir, cpus, platform, arch } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { db, closeDatabase } from '../src/server/db.ts';
import { initializeCatalog, readCatalog } from '../src/server/repository.ts';
import { contentRelatedSources } from '../src/server/source-provenance.ts';
import type { Catalog, Update } from '../src/lib/domain.ts';

const directory = mkdtempSync(join(tmpdir(), 'every-inch-catalog-benchmark-'));
process.env.EVERY_INCH_DB_PATH = join(directory, 'benchmark.sqlite');
delete process.env.VERCEL; delete process.env.EVERY_INCH_READONLY_DEMO;
initializeCatalog();
// Preserved behavior of the pre-optimization implementation, against the same DB.
function before(): Catalog {
    initializeCatalog();
    const all = <T>(table: string, where = ''): T[] => db().prepare(`SELECT body FROM ${table} ${where}`).all().map(row => JSON.parse(String(row.body)) as T);
    const updates = db().prepare("SELECT * FROM content_items WHERE status NOT IN('archived','rejected')").all().flatMap(row => {
        const value = row.status === 'published' ? row : db().prepare("SELECT body FROM content_versions WHERE content_id=? AND status='published' ORDER BY version DESC LIMIT 1").get(String(row.id));
        if (!value) return [];
        return [{ ...JSON.parse(String(value.body)) as Update, relatedSources: contentRelatedSources(String(row.id)) }];
    });
    return { scenarios: all('scenarios'), tasks: all('tasks'), sources: all('sources'), products: all('products'), methods: all('methods', "WHERE status='published'"), skills: all('skills'), suites: all('eval_suites'), updates };
}
assert.deepEqual(readCatalog(), before());
const iterations = 600, rounds = 7;
function measure(fn: () => Catalog) {
    const started = performance.now();
    for (let i = 0; i < iterations; i++) assert.equal(fn().methods.length, 11);
    return (performance.now() - started) / iterations;
}
for (let i = 0; i < 30; i++) { before(); readCatalog(); }
const old: number[] = [], hot: number[] = [];
for (let i = 0; i < rounds; i++) {
    if (i % 2) { hot.push(measure(readCatalog)); old.push(measure(before)); }
    else { old.push(measure(before)); hot.push(measure(readCatalog)); }
}
const median = (samples: number[]) => [...samples].sort((a, b) => a - b)[Math.floor(samples.length / 2)];
const snapshot = readCatalog();
const report = {
    measuredAt: new Date().toISOString(), environment: { node: process.version, platform: platform(), arch: arch(), cpu: cpus()[0]?.model ?? 'unknown' },
    scope: 'Local synchronous readCatalog service only. Repeated unchanged reads on a seeded SQLite database; not page latency, browser performance, concurrency throughput or production load.',
    dataset: { entities: Object.fromEntries(Object.entries(snapshot).map(([name, rows]) => [name, rows.length])), serializedBytes: Buffer.byteLength(JSON.stringify(snapshot)) },
    protocol: { iterationsPerRound: iterations, rounds, warmups: 30, order: 'alternating before/after', networkRequests: 0, cache: 'one serialized snapshot, maximum 4 MiB; invalidate on connection change or SQLite data_version / total_changes; bypass in transactions' },
    before: { millisecondsPerReadByRound: old, medianMillisecondsPerRead: median(old) },
    after: { millisecondsPerReadByRound: hot, medianMillisecondsPerRead: median(hot) },
    speedRatio: median(old) / median(hot),
    limitations: ['Same small seed dataset, one warm process, no real user workload.', 'Deep-copy and publication permission checks remain; no evaluation-result cache.', 'Every database change conservatively invalidates the catalog; write-heavy workload benefits can be lower.'],
};
mkdirSync('evidence', { recursive: true });
writeFileSync('evidence/catalog-performance.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
closeDatabase();
