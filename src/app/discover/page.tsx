import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getCatalog } from '@/lib/content';
import { browseUpdates, readDiscoveryQuery } from '@/lib/discovery';
import { getPublicFreshness } from '@/server/source-freshness';
import { FreshnessStatus } from '@/components/freshness-status';
import { DiscoveryControls, DiscoveryEmpty, DiscoveryPagination } from '@/components/discovery-controls';
import { UpdateSummaryCard } from '@/components/discovery-cards';
import '@/components/evaluation.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: '发现新用法' };
export default async function DiscoverPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [catalog, raw] = await Promise.all([getCatalog(), searchParams]);
  const query = readDiscoveryQuery(raw, 'update');
  const result = browseUpdates(catalog, query);
  return <div className="container research-page discovery-page">
    <header className="discovery-page-head">
      <div><span className="eyebrow">发现新用法</span><h1>把新变化，接到工作里。</h1><p>看能做什么、怎么试，以及仍有哪些限制。</p></div>
      <Link href={query.task ? `/evaluations?task=${encodeURIComponent(query.task)}` : '/evaluations'} className="discovery-head-link">想确认实际效果？<strong>打开场景评测 <ArrowRight size={16}/></strong></Link>
    </header>
    <DiscoveryControls path="/discover" query={query} label="检索新用法" placeholder="工具、能力或具体工作目标" selectors={[
      { key: 'task', label: '任务', emptyLabel: '全部任务', options: catalog.tasks.map(task => ({ value: task.id, label: task.title, aliases: [task.slug] })) },
    ]}/>
    <div className="discovery-result-heading"><strong>{result.total} 条已整理用法</strong><span>{query.q ? '按关键词相关度' : '最近整理在前'} · 来源日期单独记录</span></div>
    {result.invalidPage && <p className="discovery-page-notice" role="status">页码无效，已显示第一页，其他条件保持不变。</p>}
    {result.items.length ? <div className="discovery-update-list">{result.items.map(update => <UpdateSummaryCard update={update} catalog={catalog} key={update.id}/>)}</div> : <DiscoveryEmpty path="/discover" query={query} result={result} noun="新用法" fallback={{ href: query.task ? `/methods?task=${encodeURIComponent(query.task)}` : '/methods', label: '查看已有方法' }}/>}
    <DiscoveryPagination path="/discover" query={query} result={result}/>
    <div className="discovery-freshness"><FreshnessStatus value={getPublicFreshness()}/></div>
  </div>;
}
