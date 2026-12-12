import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getCatalog } from '@/lib/content';
import { browseEvaluations, readDiscoveryQuery } from '@/lib/discovery';
import { getEvaluationReport } from '@/server/evaluation';
import { DiscoveryControls, DiscoveryEmpty, DiscoveryPagination } from '@/components/discovery-controls';
import { EvaluationSummaryCard } from '@/components/discovery-cards';
import '@/components/evaluation.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: '场景评测' };
export default async function EvaluationsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [catalog, raw] = await Promise.all([getCatalog(), searchParams]);
  const query = readDiscoveryQuery(raw, 'evaluation');
  const result = browseEvaluations(catalog, query);
  // Only the visible page needs evidence summaries. Publication checks still run on every read.
  const reports = await Promise.all(result.items.map(suite => getEvaluationReport(suite.id)));
  return <div className="container research-page discovery-page">
    <header className="discovery-page-head">
      <div><span className="eyebrow">场景评测</span><h1>同一个任务，对照证据选。</h1><p>固定材料与标准，再比较产品和工作流。未测状态始终保留。</p></div>
      <Link href={query.task ? `/methods?task=${encodeURIComponent(query.task)}` : '/methods'} className="discovery-head-link">先跟着做一次？<strong>找到对应方法 <ArrowRight size={16}/></strong></Link>
    </header>
    <DiscoveryControls path="/evaluations" query={query} label="检索场景评测" placeholder="任务、输入材料或参评工具，如：CSV 去重" selectors={[
      { key: 'scenario', label: '领域', emptyLabel: '全部领域', options: catalog.scenarios.map(scenario => ({ value: scenario.id, label: scenario.title, aliases: [scenario.slug] })) },
      { key: 'task', label: '任务', emptyLabel: '全部任务', options: catalog.tasks.map(task => ({ value: task.id, label: task.title, aliases: [task.slug] })) },
    ]}/>
    <div className="discovery-result-heading"><strong>{result.total} 份任务协议</strong><span>{query.q ? '按关键词相关度' : '按任务整理'} · 未测不显示零分</span></div>
    {result.invalidPage && <p className="discovery-page-notice" role="status">页码无效，已显示第一页，其他条件保持不变。</p>}
    {result.items.length ? <div className="discovery-evaluation-grid">{result.items.map((suite, index) => <EvaluationSummaryCard key={suite.id} suite={suite} report={reports[index]} catalog={catalog}/>)}</div> : <DiscoveryEmpty path="/evaluations" query={query} result={result} noun="评测协议" fallback={{ href: query.task ? `/methods?task=${encodeURIComponent(query.task)}` : '/methods', label: '查看已有方法' }}/>}
    <DiscoveryPagination path="/evaluations" query={query} result={result}/>
  </div>;
}
