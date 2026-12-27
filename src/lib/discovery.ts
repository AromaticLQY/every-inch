/** Public catalogue browsing: hard filters first, shared ranking second, pagination last. */
import type { Catalog, EvaluationSuite, Product, Update } from './domain.ts';
import { USABLE } from './rights.ts';
import { parseSearchQuery, rankCatalog, type SearchQuery } from './search.ts';

export type DiscoveryKind = 'product' | 'update' | 'evaluation';
export type DiscoveryQuery = { q: string; task: string; scenario: string; language: string; /** 能不能拿去商用：ok 或 no。 */ use: string; page: string };
export const DISCOVERY_PAGE_SIZE = 12;
export const DISCOVERY_PATHS = { product: '/tools', update: '/discover', evaluation: '/evaluations' } as const;
const fields: Record<DiscoveryKind, (keyof DiscoveryQuery)[]> = {
  product: ['q', 'task', 'language', 'use', 'page'],
  update: ['q', 'task', 'page'],
  evaluation: ['q', 'task', 'scenario', 'page'],
};
const single = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] || '' : value || '').trim();
export function readDiscoveryQuery(raw: Record<string, string | string[] | undefined>, kind: DiscoveryKind): DiscoveryQuery {
  const query: DiscoveryQuery = { q: '', task: '', scenario: '', language: '', use: '', page: '' };
  for (const key of fields[kind]) query[key] = single(raw[key]);
  return query;
}

/** Changing any filter starts at page one. Pagination links must explicitly pass page. */
export function discoveryPath(path: string, query: DiscoveryQuery, patch: Partial<DiscoveryQuery> = {}): string {
  const kind = (Object.entries(DISCOVERY_PATHS).find(([, value]) => value === path)?.[0] || 'product') as DiscoveryKind;
  const next = { ...query, ...patch, page: patch.page || '' };
  const params = new URLSearchParams();
  for (const key of fields[kind]) if (next[key]) params.set(key, next[key]);
  return `${path}${params.size ? `?${params.toString()}` : ''}`;
}

export interface DiscoverySelection<T> { items: T[]; issue: SearchQuery['issue'] }
export interface DiscoveryPage<T> extends DiscoverySelection<T> {
  total: number; page: number; pageCount: number; pageSize: number; invalidPage: boolean; outOfRange: boolean;
}

function rankedItems<T extends { id: string }>(catalog: Catalog, kind: DiscoveryKind, query: string, eligible: T[]): DiscoverySelection<T> {
  const parsed = parseSearchQuery(query);
  if (parsed.issue) return { items: [], issue: parsed.issue };
  if (!parsed.query) return { items: eligible, issue: null };
  const index = new Map(eligible.map(item => [item.id, item]));
  const restricted: Catalog = {
    ...catalog, methods: [], skills: [],
    products: kind === 'product' ? eligible as unknown as Product[] : [],
    updates: kind === 'update' ? eligible as unknown as Update[] : [],
    suites: kind === 'evaluation' ? eligible as unknown as EvaluationSuite[] : [],
  };
  return { items: rankCatalog(restricted, query, kind).map(hit => index.get(hit.id)!).filter(Boolean), issue: null };
}

export function filterProducts(catalog: Catalog, query: DiscoveryQuery): DiscoverySelection<Product> {
  const task = catalog.tasks.find(item => item.id === query.task || item.slug === query.task);
  const eligible = catalog.products.filter(product =>
    (!query.task || Boolean(task && product.taskIds.includes(task.id))) &&
    (!query.language || product.languages.includes(query.language)) &&
    (!query.use || (query.use === 'ok' ? USABLE.includes(product.commercial ?? 'unread') : query.use === 'no' && product.commercial === 'no')),
  ).sort((a, b) => a.name.localeCompare(b.name, 'zh-CN') || a.id.localeCompare(b.id));
  return rankedItems(catalog, 'product', query.q, eligible);
}
export function filterUpdates(catalog: Catalog, query: DiscoveryQuery): DiscoverySelection<Update> {
  const task = catalog.tasks.find(item => item.id === query.task || item.slug === query.task);
  const eligible = catalog.updates.filter(update => update.status === 'published' &&
    (!query.task || Boolean(task && update.taskIds.includes(task.id))),
  ).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id));
  return rankedItems(catalog, 'update', query.q, eligible);
}
export function filterEvaluations(catalog: Catalog, query: DiscoveryQuery): DiscoverySelection<EvaluationSuite> {
  const task = catalog.tasks.find(item => item.id === query.task || item.slug === query.task);
  const scenario = catalog.scenarios.find(item => item.id === query.scenario || item.slug === query.scenario);
  const eligible = catalog.suites.filter(suite => {
    const current = catalog.tasks.find(item => item.id === suite.taskId);
    return (!query.task || Boolean(task && suite.taskId === task.id)) &&
      (!query.scenario || Boolean(scenario && current?.scenarioId === scenario.id));
  });
  return rankedItems(catalog, 'evaluation', query.q, eligible);
}
function paginated<T>(selection: DiscoverySelection<T>, query: DiscoveryQuery): DiscoveryPage<T> {
  const rawPage = query.page;
  const valid = /^\d{1,6}$/.test(rawPage) && Number(rawPage) >= 1;
  const page = valid ? Number(rawPage) : 1;
  const total = selection.items.length;
  const pageCount = Math.max(1, Math.ceil(total / DISCOVERY_PAGE_SIZE));
  const offset = (page - 1) * DISCOVERY_PAGE_SIZE;
  return { ...selection, items: selection.items.slice(offset, offset + DISCOVERY_PAGE_SIZE), total, page, pageCount,
    pageSize: DISCOVERY_PAGE_SIZE, invalidPage: Boolean(rawPage && !valid), outOfRange: page > pageCount };
}
export const browseProducts = (catalog: Catalog, query: DiscoveryQuery) => paginated(filterProducts(catalog, query), query);
export const browseUpdates = (catalog: Catalog, query: DiscoveryQuery) => paginated(filterUpdates(catalog, query), query);
export const browseEvaluations = (catalog: Catalog, query: DiscoveryQuery) => paginated(filterEvaluations(catalog, query), query);
