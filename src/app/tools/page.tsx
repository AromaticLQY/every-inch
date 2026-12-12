import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getCatalog } from '@/lib/content';
import { browseProducts, readDiscoveryQuery } from '@/lib/discovery';
import { DiscoveryControls, DiscoveryEmpty, DiscoveryPagination } from '@/components/discovery-controls';
import { ProductSummaryCard } from '@/components/discovery-cards';
import '@/components/evaluation.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: '工具库' };
export default async function ToolsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [catalog, raw] = await Promise.all([getCatalog(), searchParams]);
  const query = readDiscoveryQuery(raw, 'product');
  const result = browseProducts(catalog, query);
  const languages = [...new Set(catalog.products.flatMap(product => product.languages))].sort();
  return <div className="container research-page discovery-page">
    <header className="discovery-page-head">
      <div><span className="eyebrow">工具库</span><h1>为手头的任务，选工具。</h1><p>先看用途与使用条件，实际表现去对应任务评测里核对。</p></div>
      <Link href={query.task ? `/methods?task=${encodeURIComponent(query.task)}` : '/methods'} className="discovery-head-link">不知道工具名？<strong>按任务找方法 <ArrowRight size={16}/></strong></Link>
    </header>
    <DiscoveryControls path="/tools" query={query} label="检索工具" placeholder="任务、材料或工具名，如：会议 负责人、Claude" selectors={[
      { key: 'task', label: '任务', emptyLabel: '全部任务', options: catalog.tasks.map(task => ({ value: task.id, label: task.title, aliases: [task.slug] })) },
      { key: 'language', label: '语言', emptyLabel: '不限语言', options: languages.map(language => ({ value: language, label: language })) },
    ]}/>
    <div className="discovery-result-heading"><strong>{result.total} 个产品</strong><span>{query.q ? '按关键词相关度' : '按名称排列'} · 资料收录不代表实测推荐</span></div>
    {result.invalidPage && <p className="discovery-page-notice" role="status">页码无效，已显示第一页，其他条件保持不变。</p>}
    {result.items.length ? <div className="discovery-product-grid">{result.items.map(product => <ProductSummaryCard product={product} catalog={catalog} key={product.id}/>)}</div> : <DiscoveryEmpty path="/tools" query={query} result={result} noun="工具" fallback={{ href: '/methods', label: '按任务找方法' }}/>}
    <DiscoveryPagination path="/tools" query={query} result={result}/>
  </div>;
}
