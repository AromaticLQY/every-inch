import { performance } from 'node:perf_hooks';
import { mkdirSync, writeFileSync } from 'node:fs';
import { CATALOG } from '../content/catalog.ts';
import { rankMethods } from '../src/lib/search.ts';
import { searchQueries } from '../fixtures/search/queries.ts';

function legacy(query: string): string[] {
  const needle = query.toLocaleLowerCase().trim();
  return CATALOG.methods.filter(method => {
    const task = CATALOG.tasks.find(task => task.id === method.taskId);
    return [method.title, method.summary, method.input, method.output, method.fit, task?.title, ...(task?.aliases || [])].join(' ').toLocaleLowerCase().includes(needle);
  }).map(method => method.id);
}
const rows = searchQueries.map(sample => ({ ...sample, before: legacy(sample.query).slice(0, 3), after: rankMethods(CATALOG, sample.query).slice(0, 3).map(hit => hit.id) }));
const positive = rows.filter(row => row.expected !== null);
const negative = rows.filter(row => row.expected === null);
const latencies: number[] = [];
for (let i = 0; i < 50; i++) rankMethods(CATALOG, searchQueries[i % searchQueries.length].query);
for (let i = 0; i < 500; i++) {
  const start = performance.now();
  rankMethods(CATALOG, searchQueries[i % searchQueries.length].query);
  latencies.push(performance.now() - start);
}
latencies.sort((a, b) => a - b);
const summary = {
  executedAt: new Date().toISOString(), node: process.version,
  scope: '28 hand-authored regression queries on 11 seeded methods. Includes vocabulary used to design aliases; not held-out evaluation, production traffic, user validation or an end-to-end browser timing.',
  baseline: 'Original getMethods whole-query substring match over title, summary, input, output, fit, task title and aliases; original catalogue order.',
  positiveQueries: positive.length, negativeQueries: negative.length,
  before: { top1: positive.filter(row => row.before[0] === row.expected).length, top3: positive.filter(row => row.before.includes(row.expected!)).length, correctEmpty: negative.filter(row => !row.before.length).length },
  after: { top1: positive.filter(row => row.after[0] === row.expected).length, top3: positive.filter(row => row.after.includes(row.expected!)).length, correctEmpty: negative.filter(row => !row.after.length).length },
  matchingLatencyMs: { runs: latencies.length, p50: latencies[249], p95: latencies[474], p99: latencies[494], includes: 'query parsing, public method document construction and scoring; excludes DB, network and rendering' },
  modelRequests: 0, additionalDependencies: 0, rows,
};
mkdirSync('evidence', { recursive: true });
writeFileSync('evidence/search-benchmark.json', JSON.stringify(summary, null, 2) + '\n');
console.log(JSON.stringify({ ...summary, rows: undefined }, null, 2));
