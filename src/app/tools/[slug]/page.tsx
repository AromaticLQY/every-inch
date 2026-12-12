import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getCatalog, getProductFacts } from "@/lib/content";
import {
  ResearchBadge,
  ResearchBreadcrumbs,
  SourceReferences,
  SourceRegister,
} from "@/components/research-ui";
import "@/components/evaluation.css";
import { ProductFacts } from "@/components/product-facts";
export const dynamic = "force-dynamic";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata> {
  const [catalog, {slug}] = await Promise.all([getCatalog(), params]);
  const item = catalog.products.find(item => (item.slug === slug || item.id === slug));
  return {title:item?.name ?? "工具详情"};
}
export default async function ToolDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [catalog, { slug }] = await Promise.all([getCatalog(), params]);
  const product = catalog.products.find(
    (item) => item.slug === slug || item.id === slug,
  );
  if (!product) notFound();
  const maintainedFacts=await getProductFacts(product.id);
  const methods = catalog.methods.filter((item) =>
    item.productIds.includes(product.id),
  );
  const suites = catalog.suites.filter((item) =>
    item.candidates.some((candidate) => candidate.productId === product.id),
  );
  const priceSource = catalog.sources.find(
    (item) => item.id === product.pricingSourceId,
  );
  const sourceIds = [
    ...product.claims.flatMap((claim) => claim.sourceIds),
    ...(priceSource ? [priceSource.id] : []),
    ...(maintainedFacts?.plans.flatMap(plan=>plan.source?[plan.source.id]:[])??[]),
    ...(maintainedFacts?.models.flatMap(link=>[...(link.source?[link.source.id]:[]),...(link.model?.source?[link.model.source.id]:[])])??[]),
  ];
  return (
    <div className="container research-page">
      <ResearchBreadcrumbs
        items={[{ label: "工具库", href: "/tools" }, { label: product.name }]}
      />
      <header className="tool-profile-header">
        <div>
          <div className="tool-profile-title">
            <span className="tool-monogram" aria-hidden="true">
              {product.name.slice(0, 1)}
            </span>
            <div>
              <h1>{product.name}</h1>
              <p>产品资料 · {product.category}</p>
            </div>
          </div>
          <p className="tool-profile-description">{product.summary}</p>
          <div className="research-tokens">
            {product.taskIds.slice(0, 3).map((id) => {
              const task = catalog.tasks.find((item) => item.id === id);
              return task ? (
                <Link
                  key={id}
                  href={`/methods?task=${task.id}`}
                  className="research-token"
                >
                  {task.title}
                </Link>
              ) : null;
            })}
          </div>
          <div className="research-actions">
            <a
              href={product.url}
              target="_blank"
              rel="noopener noreferrer"
              className="button"
            >
              打开产品官网
              <ArrowUpRight size={15} />
            </a>
            <a href="#related-methods" className="button secondary">
              看具体做法
              <ArrowRight size={15} />
            </a>
          </div>
        </div>
        <dl className="tool-facts">
          <div>
            <dt>价格与套餐</dt>
            <dd>
              {maintainedFacts?.plans.length?`${maintainedFacts.plans.length} 项当前版本套餐资料`:"当前版本套餐资料待补充"}
              <small style={{display:"block",fontSize:12,color:"var(--muted)"}}>
                {maintainedFacts?`产品资料版本 ${maintainedFacts.productVersionLabel}`:"产品资料版本待确认"}
              </small>
              <a className="research-shortcut" href="#maintained-product-facts">核对套餐与模型资料<ArrowRight size={13}/></a>
            </dd>
          </div>
          <div>
            <dt>语言 / 地区</dt>
            <dd>
              {product.languages.join("、")}
              <br />
              {product.region}
            </dd>
          </div>
          <div>
            <dt>使用入口 / 导出</dt>
            <dd>
              {product.access.join("、")}
              <br />
              {product.exportFormats.join("、") || "导出方式待核对"}
            </dd>
          </div>
          <div>
            <dt>上手与隐私</dt>
            <dd>
              {product.setup}
              <br />
              {product.privacy}
            </dd>
          </div>
        </dl>
      </header>
      <p className="notice warning">
        资料收录不等于本站推荐。网页产品、API、套餐和底层模型分别核对；海外环境可访问，也不证明中国大陆能注册、支付或正常使用。
      </p>
      <ProductFacts facts={maintainedFacts}/>
      <section className="evaluation-section">
        <div className="section-head">
          <h2>能力主张与核验状态</h2>
          <a className="research-shortcut" href="#maintained-product-facts">查看当前模型映射<ArrowRight size={13}/></a>
        </div>
        <div className="claim-list">
          {product.claims.map((claim, index) => (
            <article key={`${index}-${claim.text}`}>
              <ResearchBadge status={claim.verification} />
              <p>{claim.text}</p>
              <SourceReferences
                ids={claim.sourceIds}
                sources={catalog.sources}
              />
              {claim.note && (
                <small style={{ display: "block", marginTop: 10 }}>
                  {claim.note}
                </small>
              )}
            </article>
          ))}
        </div>
      </section>
      <section className="evaluation-section">
        <div className="section-head">
          <h2>在具体任务里表现如何</h2>
        </div>
        {suites.length ? (
          <div className="research-related-list">
            {suites.map((suite) => (
              <Link key={suite.id} href={`/evaluations/${suite.slug}`}>
                <span>
                  {suite.title}
                  <small
                    style={{
                      display: "block",
                      fontSize: 12,
                      color: "var(--muted)",
                    }}
                  >
                    按任务协议查看已公开证据；未实测时不提供评分。
                  </small>
                </span>
                <ArrowRight size={16} />
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h3>暂无关联的任务评测</h3>
            <p>可以先阅读官方资料；真实运行和人工复核完成前不生成推荐分数。</p>
          </div>
        )}
      </section>
      <section className="evaluation-section" id="related-methods">
        <div className="section-head">
          <h2>把它用进一件工作</h2>
        </div>
        {methods.length ? (
          <div className="research-related-list">
            {methods.map((method) => (
              <Link key={method.id} href={`/methods/${method.slug}`}>
                {method.title}
                <ArrowRight size={16} />
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h3>方法仍在整理</h3>
            <p>先按任务查看其他可跟做方案。</p>
            <Link className="button secondary" href="/methods">
              找方法
            </Link>
          </div>
        )}
      </section>
      <section className="evaluation-section">
        <div className="section-head">
          <h2>资料出处</h2>
        </div>
        <SourceRegister ids={sourceIds} catalog={catalog} />
      </section>
    </div>
  );
}
