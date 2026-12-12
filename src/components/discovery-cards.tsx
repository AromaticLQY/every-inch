import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Layers3, ListChecks } from 'lucide-react';
import type { Catalog, EvaluationReport, EvaluationSuite, Product, Update } from '@/lib/domain';
import { dateLabel, evaluationStage, ResearchBadge } from './research-ui';

export function ProductSummaryCard({ product, catalog }: { product: Product; catalog: Catalog }) {
  const tasks = product.taskIds.flatMap(id => { const task = catalog.tasks.find(item => item.id === id); return task ? [task] : []; });
  return <article className="discovery-product" data-family={tasks[0]?.scenarioId}>
    <div className="discovery-product-face">
      <span className="discovery-monogram" aria-hidden="true">{product.name.slice(0, 1)}</span>
      <span>{product.category}</span>
      <ArrowUpRight size={22} aria-hidden="true"/>
    </div>
    <div className="discovery-product-copy">
      <h2><Link href={`/tools/${product.slug}`}>{product.name}</Link></h2>
      <p className="discovery-summary">{product.summary}</p>
      <div className="discovery-task-tags" aria-label="关联任务">{tasks.slice(0, 2).map(task => <Link href={`/methods?task=${encodeURIComponent(task.id)}`} key={task.id}>{task.title}</Link>)}</div>
      <div className="discovery-product-meta"><span>{product.languages.slice(0, 2).join(' / ') || '语言待核对'}</span><span>{product.pricingCheckedAt ? `价格核对 ${dateLabel(product.pricingCheckedAt)}` : '价格待核验'}</span></div>
      <details className="discovery-card-details"><summary>使用条件</summary><div><p>{product.access.join(' / ')}</p><p>{product.pricing}</p>{!product.pricingCheckedAt && <p>价格与免费额度以官方当前说明为准。</p>}</div></details>
      <Link href={`/tools/${product.slug}`} className="discovery-card-action">用途、条件与方法 <ArrowRight size={16}/></Link>
    </div>
  </article>;
}
export function UpdateSummaryCard({ update, catalog }: { update: Update; catalog: Catalog }) {
  const source = catalog.sources.find(item => item.id === update.sourceId);
  const tasks = update.taskIds.flatMap(id => { const task = catalog.tasks.find(item => item.id === id); return task ? [task] : []; });
  return <article className="discovery-update">
    <div className="discovery-update-mark" aria-hidden="true"><Layers3 size={27}/><span>用法线索</span></div>
    <div className="discovery-update-copy">
      <div className="discovery-update-top"><ResearchBadge status={update.verification}/><span>本站整理 {dateLabel(update.updatedAt, '待核对')}</span></div>
      <h2><Link href={`/discover/${update.slug}`}>{update.title}</Link></h2>
      <p className="discovery-summary">{update.summary}</p>
      <div className="discovery-task-tags" aria-label="关联任务">{tasks.slice(0, 2).map(task => <Link href={`/methods?task=${encodeURIComponent(task.id)}`} key={task.id}>{task.title}</Link>)}</div>
      <details className="discovery-card-details"><summary>来源与日期</summary><div><p>{source?.name ?? '出处待核对'}</p><p>来源日期 {dateLabel(update.publishedAt, '未记录')}</p></div></details>
    </div>
    <Link href={`/discover/${update.slug}`} className="discovery-update-action" aria-label={`查看用法：${update.title}`}>怎么试<ArrowRight size={17}/></Link>
  </article>;
}
export function EvaluationSummaryCard({ suite, report, catalog }: { suite: EvaluationSuite; report: EvaluationReport; catalog: Catalog }) {
  const task = catalog.tasks.find(item => item.id === suite.taskId);
  const scenario = catalog.scenarios.find(item => item.id === task?.scenarioId);
  const stage = evaluationStage(report);
  const cases = new Set(report.runs.map(run => run.caseId)).size;
  return <article className="discovery-evaluation" data-family={scenario?.id}>
    <div className="discovery-evaluation-main">
      <div className="discovery-evaluation-top"><span><ListChecks size={16}/>{scenario?.title || '场景评测'}</span><span className={`badge ${report.comparable ? 'good' : 'neutral'}`}>{stage.label}</span></div>
      <h2><Link href={`/evaluations/${suite.slug}`}>{suite.title}</Link></h2>
      <p className="discovery-summary">{suite.expectedFormat}</p>
      <div className="discovery-candidates" aria-label="候选方案">{suite.candidates.slice(0, 3).map(candidate => <span key={candidate.id}>{candidate.label}</span>)}{suite.candidates.length > 3 && <span>另 {suite.candidates.length - 3} 个</span>}</div>
      <details className="discovery-card-details"><summary>标准与证据状态</summary><div><p>{suite.summary}</p><strong>{stage.title}</strong><p>{stage.description}</p><ul>{suite.constraints.map(constraint => <li key={constraint}>{constraint}</li>)}</ul></div></details>
    </div>
    <div className="discovery-evaluation-foot"><span>协议 v{suite.version} · {suite.candidates.length} 个候选 · {cases} 个公开案例</span><Link href={`/evaluations/${suite.slug}`}>查看评测<ArrowRight size={16}/></Link></div>
  </article>;
}
