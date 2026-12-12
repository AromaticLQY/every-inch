import Link from 'next/link';
import Form from 'next/form';
import { BriefcaseBusiness, FlaskConical, Newspaper, NotebookPen, Puzzle, Search, Wrench } from 'lucide-react';
import { getCatalog } from '@/lib/content';
import { EmptyState } from '@/components/ui';
import { SEARCH_KINDS, SEARCH_KIND_LABELS, SEARCH_QUERY_LIMIT, searchCatalog, type SearchKind } from '@/lib/search';
import './search.css';

export const dynamic = 'force-dynamic';
const icons = { task: BriefcaseBusiness, method: NotebookPen, evaluation: FlaskConical, product: Wrench, update: Newspaper, skill: Puzzle };
const examples = ['会议 负责人', 'Excel去重', '商品上架', '生成练习题'];
type Query = Record<string, string | string[] | undefined>;
const single = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] || '' : value || '';

export default async function SearchPage({ searchParams }: { searchParams: Promise<Query> }) {
  const [raw, catalog] = await Promise.all([searchParams, getCatalog()]);
  const originalQuery = single(raw.q).trim();
  const kind = SEARCH_KINDS.find(value => value === single(raw.kind));
  const rawOffset = Number(single(raw.offset));
  const offset = Number.isSafeInteger(rawOffset) && rawOffset >= 0 ? rawOffset : 0;
  const result = searchCatalog(catalog, originalQuery, { kind, offset, limit: 12 });
  function path(nextKind?: SearchKind, nextOffset = 0) {
    const params = new URLSearchParams({ q: result.query });
    if (nextKind) params.set('kind', nextKind);
    if (nextOffset) params.set('offset', String(nextOffset));
    return `/search?${params.toString()}`;
  }
  const allCount = Object.values(result.counts).reduce((sum, count) => sum + count, 0);
  return <div className="container task-search-page">
    <header className="task-search-header">
      <span className="eyebrow">从你手头的事开始</span>
      <h1>想完成什么？</h1>
      <p>输入任务、材料或工具名字，找到方法与对应证据。</p>
      <Form action="/search" className="task-search-form">
        <label className="sr-only" htmlFor="search-q">搜索任务、方法与工具</label>
        <Search size={21} aria-hidden="true"/>
        <input key={originalQuery} id="search-q" name="q" defaultValue={originalQuery.slice(0, SEARCH_QUERY_LIMIT)} placeholder="例如：会议 负责人，或 Excel 去重" maxLength={SEARCH_QUERY_LIMIT} required autoComplete="off"/>
        {kind && <input type="hidden" name="kind" value={kind}/>}
        <button className="button" type="submit">搜索</button>
      </Form>
      <div className="task-search-examples"><span>试着搜</span>{examples.map(example => <Link key={example} href={`/search?q=${encodeURIComponent(example)}`}>{example}</Link>)}</div>
    </header>
    {originalQuery ? <>
      <nav className="task-search-kinds" aria-label="搜索内容类型">
        <Link href={path()} aria-current={!kind ? 'page' : undefined}>全部 <span>{allCount}</span></Link>
        {SEARCH_KINDS.map(value => <Link key={value} href={path(value)} aria-current={kind === value ? 'page' : undefined}>{SEARCH_KIND_LABELS[value]} <span>{result.counts[value]}</span></Link>)}
      </nav>
      {result.issue ? <EmptyState title={result.issue === 'no_keywords' ? '加一个具体的任务或工具名字' : '缩短描述，再试一次'} description={result.issue === 'no_keywords' ? '例如“会议纪要”“商品上架”或“Claude”。' : '请控制在 200 个字符和 24 个关键词以内。超出范围时不会忽略部分关键词继续搜索。'}/> : result.total ? <>
        <div className="task-search-result-heading"><p><strong>{result.total}</strong> 条{kind ? SEARCH_KIND_LABELS[kind] : '匹配内容'}</p><span>按文字相关度排序 · 不代表产品效果排名</span></div>
        <div className="task-search-results">
          {result.hits.map(hit => { const Icon = icons[hit.kind]; return <article className="task-search-result" key={`${hit.kind}:${hit.id}`}>
            <div className={`task-search-icon kind-${hit.kind}`} aria-hidden="true"><Icon size={22}/></div>
            <div className="task-search-result-copy"><span className="task-search-kind">{SEARCH_KIND_LABELS[hit.kind]}</span><h2><Link href={hit.url}>{hit.title}</Link></h2><p>{hit.summary}</p><div className="task-search-match" aria-label="匹配依据">{hit.matches.slice(0, 2).map(match => <span key={`${match.field}:${match.term}`}>{match.field}含“{match.term}”</span>)}{hit.matches.length > 2 && <span>另 {hit.matches.length - 2} 个关键词匹配</span>}</div></div>
            <Link className="task-search-open" href={hit.url} aria-label={`打开${hit.title}`}>查看</Link>
          </article>; })}
        </div>
        {offset >= result.total && <EmptyState title="这一页已经没有结果" action={<Link className="button secondary" href={path(kind)}>回到第一页</Link>}/>}
        {(offset > 0 || result.nextOffset !== null) && <nav className="task-search-pagination" aria-label="搜索结果分页">{offset > 0 && <Link className="button secondary" href={path(kind, Math.max(0, offset - 12))}>上一页</Link>}<span>第 {Math.floor(offset / 12) + 1} 页</span>{result.nextOffset !== null && <Link className="button secondary" href={path(kind, result.nextOffset)}>下一页</Link>}</nav>}
      </> : <EmptyState title="还没有同时符合这些关键词的内容" description={kind && allCount ? `其他内容类型中有 ${allCount} 条匹配。你的搜索词已保留。` : '可以删去一个限制词，或从已有任务中寻找。不会用无关内容填充搜索结果。'} action={<Link className="button secondary" href={kind && allCount ? path() : '/methods'}>{kind && allCount ? '查看全部类型' : '浏览已有任务'}</Link>}/>} 
    </> : <section className="task-search-start"><h2>也可以先选一件事</h2><div>{catalog.scenarios.map(scenario => <Link key={scenario.id} href={`/methods?scenario=${encodeURIComponent(scenario.id)}`}><span>{scenario.title}</span><p>{scenario.summary}</p></Link>)}</div></section>}
  </div>;
}
