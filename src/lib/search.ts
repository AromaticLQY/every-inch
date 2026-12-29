/** Bounded, deterministic public-content search. No model calls or hidden/private fields. */
import type { Catalog, Method, Task } from './domain.ts';

export const SEARCH_QUERY_LIMIT = 200;
export const SEARCH_TERM_LIMIT = 24;
export const SEARCH_KINDS = ['task', 'method', 'evaluation', 'product', 'update', 'skill'] as const;
export type SearchKind = typeof SEARCH_KINDS[number];
export const SEARCH_KIND_LABELS: Record<SearchKind, string> = {
  task: '任务', method: '方法', evaluation: '考题', product: '工具', update: '最近变化', skill: '操作单元',
};
export interface SearchHit {
  id: string; kind: SearchKind; title: string; summary: string; url: string;
  /** Ranking only. Never display this number as suitability, quality or evaluation evidence. */
  relevance: number;
  matches: { term: string; field: string }[];
}
export interface SearchQuery {
  query: string; terms: string[]; issue: 'too_long' | 'too_many_terms' | 'no_keywords' | null;
}
export interface SearchResults extends SearchQuery {
  hits: SearchHit[]; total: number; counts: Record<SearchKind, number>; nextOffset: number | null;
}

// Editor-controlled vocabulary expands task wording, not eligibility or product claims.
const TASK_ALIASES: Record<string, readonly string[]> = {
  'channel-copy': ['广告文案', '社媒文案', '朋友圈', '推广文案', 'social copy', 'marketing copy'],
  'cited-brief': ['资料调研', '研究简报', 'research brief', 'citations', '来源核对'],
  'interview-proposal': ['客户需求', '需求访谈', '访谈整理', 'interview', 'proposal'],
  'product-listing': ['商品文案', '商品详情页', '产品上架', '上新资料', 'product listing'],
  'product-compare': ['商品对比', '参数对比', '规格对照', 'sku comparison', '商品属性'],
  'study-kit': ['教学', '出题', '练习题', '教案', 'quiz', 'lesson', '学习资料'],
  'study-tutorial': ['培训教程', '操作手册', '操作指南', 'tutorial', 'how to'],
  'bookmark-kit': ['书签', '收藏夹', 'bookmark', '资料归档', '知识库'],
  'meeting-actions': ['开会', '会议纪要', '行动清单', '会后跟进', '待办', '会议记录', '会议录音', 'meeting', 'minutes', 'action items'],
  'csv-clean': ['Excel', 'spreadsheet', 'duplicates', 'dedup', '表格去重', '重复行', '数据清理', 'csv cleaning'],
  'data-brief': ['数据汇报', 'report', 'weekly report', '周报', '图表解读'],
};
export const PRODUCT_ALIASES: Record<string, readonly string[]> = {
  aippt: ['aippt.cn'], 'quark-ppt': ['夸克', 'quark', '夸克ppt'], liveppt: ['美图', '美图设计室'], islide: ['ppt插件'],
  chatgpt: ['gpt', 'openai'], claude: ['anthropic', '克劳德'], gemini: ['google', '谷歌'], notebooklm: ['notebook lm', 'notebooklm'], qianwen: ['通义', '通义千问', 'qwen'], doubao: ['豆包工作'], yuanbao: ['腾讯元宝'], kling: ['kling', '快手可灵', '做视频', '文生视频'], jimeng: ['jimeng', 'seedream', 'seedance', '画图', '做视频'], hailuo: ['hailuo', '海螺视频', '做视频'], minimax: ['minimax code'], zai: ['智谱', 'chatglm', 'glm'], baidu: ['文心', '文心助手', 'ernie'], stepfun: ['阶跃', '跃问', 'stepfun'], wenku: ['文库', '百度文库ai'], 'wps-ai': ['wps', 'wps ai', '金山办公'], gamma: ['gamma app'], midjourney: ['mj', '画图'], 'adobe-express': ['adobe express'],
  'python-csv': ['python csv'], libreoffice: ['libre office', 'calc'],
};
const STOP_WORDS = new Set(['转', '我', '我们', '你', '帮', '帮我', '请', '请问', '想', '要', '想要', '把', '将', '用', '使用', '的', '了', '来', '做', '做成', '成', '一个', '一份', '一下', '如何', '怎么', '怎样', '可以', '能', '一下子', '变成', '整理', '生成', '处理', '找到', '帮忙', '有没有', 'the', 'a', 'an', 'to', 'for', 'with', 'how', 'please', 'help', 'me', 'i', 'want']);
const chineseTerms = [...new Set([...Object.values(TASK_ALIASES).flat(), '会议', '纪要', '负责人', '截止时间', '行动项', '去重', '清洗', '表格', '访谈', '客户', '提案', '商品', '上架', '规格', '资料', '练习', '知识', '答案', '课程', '文案', '汇报', '图表', '输出', '输入', ...STOP_WORDS])].filter(term => /^[\p{Script=Han}]+$/u.test(term)).sort((a, b) => b.length - a.length);
const segmenter = new Intl.Segmenter('zh-CN', { granularity: 'word' });
const normalize = (value: string) => value.normalize('NFKC').toLocaleLowerCase('en-US').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();

function tokenize(query: string): string[] {
  return (query.match(/[\p{Script=Han}]+|[a-z0-9]+/gu) || []).flatMap(chunk => {
    if (!/^[\p{Script=Han}]/u.test(chunk)) return [chunk];
    const terms: string[] = [];
    let offset = 0;
    while (offset < chunk.length) {
      const known = chineseTerms.find(term => chunk.startsWith(term, offset));
      if (known) { terms.push(known); offset += known.length; continue; }
      let end = offset + 1;
      while (end < chunk.length && !chineseTerms.some(term => chunk.startsWith(term, end))) end++;
      terms.push(...[...segmenter.segment(chunk.slice(offset, end))].filter(part => part.isWordLike).map(part => part.segment));
      offset = end;
    }
    return terms;
  });
}

export function parseSearchQuery(value: string): SearchQuery {
  // Bound before Unicode normalization/segmentation to avoid oversized-request work.
  if (value.length > SEARCH_QUERY_LIMIT) return { query: value.slice(0, SEARCH_QUERY_LIMIT), terms: [], issue: 'too_long' };
  const query = normalize(value);
  const terms = [...new Set(tokenize(query).filter(term => !STOP_WORDS.has(term)))];
  const issue = terms.length > SEARCH_TERM_LIMIT ? 'too_many_terms' : query && !terms.length ? 'no_keywords' : null;
  return { query, terms: issue ? [] : terms, issue };
}

type Field = { label: string; value: string; weight: number };
type Document = Omit<SearchHit, 'relevance' | 'matches'> & { fields: Field[] };
const field = (label: string, value: string | readonly string[] | undefined, weight: number): Field => ({ label, value: normalize(Array.isArray(value) ? value.join(' ') : (value || '') as string), weight });
function taskFields(task: Task | undefined): Field[] {
  return task ? [field('任务', task.title, 9), field('任务别名', [...task.aliases, ...(TASK_ALIASES[task.id] || [])], 12), field('输入材料', task.input, 7), field('交付物', task.output, 8), field('适合人群', task.audience, 4)] : [];
}
function methodDocument(catalog: Catalog, method: Method, taskMap: Map<string, Task>): Document {
  return { id: method.id, kind: 'method', title: method.title, summary: method.output, url: `/methods/${encodeURIComponent(method.slug)}`,
    fields: [field('标题', method.title, 18), ...taskFields(taskMap.get(method.taskId)), field('输入材料', method.input, 7), field('交付物', method.output, 8), field('方法说明', method.summary, 3), field('适合人群', method.fit, 4), field('使用工具', method.productIds.flatMap(id => { const product = catalog.products.find(p => p.id === id); return product ? [product.name, ...(PRODUCT_ALIASES[id] || [])] : []; }), 10)] };
}
function documents(catalog: Catalog): Document[] {
  const taskMap = new Map(catalog.tasks.map(task => [task.id, task]));
  return [
    ...catalog.tasks.map(task => ({ id: task.id, kind: 'task' as const, title: task.title, summary: task.output, url: `/methods?task=${encodeURIComponent(task.id)}`, fields: [field('标题', task.title, 18), ...taskFields(task), field('任务说明', task.summary, 3)] })),
    ...catalog.methods.map(method => methodDocument(catalog, method, taskMap)),
    ...catalog.suites.map(suite => ({ id: suite.id, kind: 'evaluation' as const, title: suite.title, summary: suite.summary, url: `/evaluations/${encodeURIComponent(suite.slug)}`, fields: [field('标题', suite.title, 18), ...taskFields(taskMap.get(suite.taskId)), field('评测说明', suite.summary, 3), field('参评对象', suite.candidates.map(candidate => candidate.label), 10)] })),
    ...catalog.products.map(product => ({ id: product.id, kind: 'product' as const, title: product.name, summary: product.summary, url: `/tools/${encodeURIComponent(product.slug)}`, fields: [field('名称', product.name, 20), field('名称别名', PRODUCT_ALIASES[product.id], 12), field('分类', product.category, 6), field('产品说明', product.summary, 3), ...product.taskIds.flatMap(id => taskFields(taskMap.get(id)))] })),
    ...catalog.updates.filter(update => update.status === 'published').map(update => ({ id: update.id, kind: 'update' as const, title: update.title, summary: update.summary, url: `/discover/${encodeURIComponent(update.slug)}`, fields: [field('标题', update.title, 18), field('变化说明', update.summary, 3), ...update.taskIds.flatMap(id => taskFields(taskMap.get(id)))] })),
    ...catalog.skills.map(skill => ({ id: skill.id, kind: 'skill' as const, title: skill.title, summary: skill.output, url: `/prompts#${encodeURIComponent(skill.id)}`, fields: [field('标题', skill.title, 18), field('输入材料', skill.input, 7), field('交付物', skill.output, 8)] })),
  ];
}
function contains(text: string, term: string): boolean {
  if (!/^[a-z0-9]+$/.test(term)) return text.includes(term);
  let position = text.indexOf(term);
  while (position !== -1) {
    if (!/[a-z0-9]/.test(text[position - 1] || '') && !/[a-z0-9]/.test(text[position + term.length] || '')) return true;
    position = text.indexOf(term, position + term.length);
  }
  return false;
}
function rank(document: Document, parsed: SearchQuery): SearchHit | null {
  let relevance = 0;
  const matches: SearchHit['matches'] = [];
  for (const term of parsed.terms) {
    const match = document.fields.filter(candidate => contains(candidate.value, term)).sort((a, b) => b.weight - a.weight)[0];
    // Never silently drop a keyword just to manufacture results.
    if (!match) return null;
    relevance += match.weight;
    matches.push({ term, field: match.label });
  }
  const phrase = parsed.terms.length === 1 ? parsed.terms[0] : parsed.query;
  if (normalize(document.title) === phrase) relevance += 100;
  else if (normalize(document.title).includes(phrase)) relevance += 35;
  const { fields: _fields, ...publicFields } = document;
  void _fields;
  return { ...publicFields, relevance, matches };
}
function ranked(docs: Document[], parsed: SearchQuery): SearchHit[] {
  if (parsed.issue || !parsed.terms.length) return [];
  return docs.map(document => rank(document, parsed)).filter((hit): hit is SearchHit => Boolean(hit))
    .sort((a, b) => b.relevance - a.relevance || SEARCH_KINDS.indexOf(a.kind) - SEARCH_KINDS.indexOf(b.kind) || a.id.localeCompare(b.id, 'en'));
}
/** Shared, unpaginated ranking for already filtered public catalogue sections. */
export function rankCatalog(catalog: Catalog, query: string, kind?: SearchKind): SearchHit[] {
  const parsed = parseSearchQuery(query);
  if (parsed.issue || !parsed.terms.length) return [];
  return ranked(documents(catalog).filter(document => !kind || document.kind === kind), parsed);
}
export function rankMethods(catalog: Catalog, query: string, candidates: Method[] = catalog.methods): SearchHit[] {
  const parsed = parseSearchQuery(query);
  if (parsed.issue || !parsed.terms.length) return [];
  const taskMap = new Map(catalog.tasks.map(task => [task.id, task]));
  return ranked(candidates.map(method => methodDocument(catalog, method, taskMap)), parsed);
}
export function searchCatalog(catalog: Catalog, query: string, options: { kind?: SearchKind; limit?: number; offset?: number; skip?: SearchKind[] } = {}): SearchResults {
  const parsed = parseSearchQuery(query);
  const all = parsed.issue || !parsed.terms.length ? [] : ranked(documents(catalog).filter(document => !options.skip?.includes(document.kind)), parsed);
  const counts = Object.fromEntries(SEARCH_KINDS.map(kind => [kind, 0])) as Record<SearchKind, number>;
  for (const hit of all) counts[hit.kind]++;
  const hits = options.kind ? all.filter(hit => hit.kind === options.kind) : all;
  const limit = Number.isFinite(options.limit) ? Math.max(1, Math.min(100, Math.trunc(options.limit!))) : 24;
  const offset = Number.isFinite(options.offset) ? Math.max(0, Math.trunc(options.offset!)) : 0;
  return { ...parsed, hits: hits.slice(offset, offset + limit), total: hits.length, counts, nextOffset: offset + limit < hits.length ? offset + limit : null };
}
