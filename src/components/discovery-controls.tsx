import Form from 'next/form';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Search, SlidersHorizontal, X } from 'lucide-react';
import { discoveryPath, type DiscoveryPage, type DiscoveryQuery } from '@/lib/discovery';
import { SEARCH_QUERY_LIMIT } from '@/lib/search';
import './discovery.css';

export type DiscoverySelector = {
  key: 'task' | 'scenario' | 'language'; label: string; emptyLabel: string;
  options: { value: string; label: string; aliases?: string[] }[];
};
function optionFor(selector: DiscoverySelector, value: string) {
  return selector.options.find(option => option.value === value || option.aliases?.includes(value));
}
export function DiscoveryControls({ path, query, selectors, placeholder, label }: {
  path: string; query: DiscoveryQuery; selectors: DiscoverySelector[]; placeholder: string; label: string;
}) {
  const active = selectors.filter(selector => Boolean(query[selector.key]));
  const chips = [
    ...(query.q ? [{ key: 'q' as const, label: `搜索：${query.q.slice(0, 60)}${query.q.length > 60 ? '…' : ''}` }] : []),
    ...active.map(selector => ({ key: selector.key, label: `${selector.label}：${optionFor(selector, query[selector.key])?.label || `未识别（${query[selector.key].slice(0, 40)}）`}` })),
  ];
  return <section className="discovery-controls" aria-label={label}>
    <Form action={path} role="search" aria-label={label}>
      <div key={`${query.q}|${query.task}|${query.scenario}|${query.language}|${query.page}`}>
        <div className="discovery-search-row">
          <label className="discovery-search-field">
            <span className="sr-only">{label}</span><Search size={19} aria-hidden="true"/>
            <input name="q" defaultValue={query.q.slice(0, SEARCH_QUERY_LIMIT)} maxLength={SEARCH_QUERY_LIMIT} placeholder={placeholder} autoComplete="off"/>
          </label>
          <button type="submit" className="button">查找 <ArrowRight size={16} aria-hidden="true"/></button>
        </div>
        <details className="discovery-filter-drawer" open={active.length > 0}>
          <summary><SlidersHorizontal size={15} aria-hidden="true"/><span>按{selectors.map(selector => selector.label).join('、')}筛选</span>{active.length > 0 && <span className="discovery-filter-number">已选 {active.length} 项</span>}</summary>
          <div className="discovery-selectors">
            {selectors.map(selector => {
              const selected = optionFor(selector, query[selector.key]);
              return <label key={selector.key}>
                <span>{selector.label}</span>
                <select name={selector.key} defaultValue={selected?.value || query[selector.key]}>
                  <option value="">{selector.emptyLabel}</option>
                  {query[selector.key] && !selected && <option value={query[selector.key]}>未识别的条件：{query[selector.key].slice(0, 40)}</option>}
                  {selector.options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              </label>;
            })}
            <button className="button secondary" type="submit">应用条件</button>
          </div>
        </details>
      </div>
    </Form>
    {chips.length > 0 && <div className="discovery-active" aria-label="当前已应用条件">
      {chips.map(chip => <Link key={chip.key} href={discoveryPath(path, query, { [chip.key]: '' })} aria-label={`移除${chip.label}`}><span>{chip.label}</span><X size={14} aria-hidden="true"/></Link>)}
      <Link href={path} className="discovery-clear">清除全部</Link>
    </div>}
  </section>;
}

export function DiscoveryEmpty({ path, query, result, noun, fallback }: {
  path: string; query: DiscoveryQuery; result: DiscoveryPage<unknown>; noun: string; fallback?: { href: string; label: string };
}) {
  const title = result.issue === 'no_keywords' ? '加一个具体任务或工具名字' : result.issue ? '请把搜索词缩短一些' : result.outOfRange ? '这一页已经没有内容' : `没有同时符合这些条件的${noun}`;
  return <section className="discovery-empty">
    <Search size={26} aria-hidden="true"/><h2>{title}</h2>
    <p>{result.issue === 'no_keywords' ? '例如“会议 负责人”或“Excel 去重”。' : result.issue ? '最多 200 个字符、24 个关键词；这次没有忽略任何关键词继续搜索。' : result.outOfRange ? '当前筛选条件仍然保留，可以回到第一页。' : '条件已经保留。移除上方的一项条件，再试一次。'}</p>
    <div>
      {result.outOfRange && <Link className="button secondary" href={discoveryPath(path, query)}>回到第一页</Link>}
      {query.q && !result.outOfRange && <Link className="button secondary" href={discoveryPath(path, query, { q: '' })}>移除搜索词，保留条件</Link>}
      {!query.q && !result.outOfRange && fallback && <Link className="button secondary" href={fallback.href}>{fallback.label}<ArrowRight size={15}/></Link>}
    </div>
  </section>;
}
export function DiscoveryPagination({ path, query, result }: { path: string; query: DiscoveryQuery; result: DiscoveryPage<unknown> }) {
  if (result.issue || result.pageCount < 2 || result.outOfRange) return null;
  return <nav className="discovery-pagination" aria-label="结果分页">
    {result.page > 1 ? <Link href={discoveryPath(path, query, { page: String(result.page - 1) })} className="button secondary"><ArrowLeft size={15}/>上一页</Link> : <span/>}
    <span>第 {result.page} / {result.pageCount} 页</span>
    {result.page < result.pageCount ? <Link href={discoveryPath(path, query, { page: String(result.page + 1) })} className="button secondary">下一页<ArrowRight size={15}/></Link> : <span/>}
  </nav>;
}
