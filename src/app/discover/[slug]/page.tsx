import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getCatalog } from "@/lib/content";
import {
  dateLabel,
  ResearchBadge,
  ResearchBreadcrumbs,
  SourceRegister,
} from "@/components/research-ui";
import "@/components/evaluation.css";
import "@/components/product-facts.css";
export const dynamic = "force-dynamic";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata> {
  const [catalog, {slug}] = await Promise.all([getCatalog(), params]);
  const item = catalog.updates.find(item => (item.slug === slug || item.id === slug) && item.status === "published");
  return {title:item?.title ?? "用法详情"};
}
export default async function DiscoverDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [catalog, { slug }] = await Promise.all([getCatalog(), params]);
  const update = catalog.updates.find(
    (item) =>
      (item.slug === slug || item.id === slug) && item.status === "published",
  );
  if (!update) notFound();
  const source = catalog.sources.find((item) => item.id === update.sourceId);
  const relatedSources=update.relatedSources??[];
  const relationLabel={duplicate:"同事件来源",reprint:"转载线索",update:"后续更新"};
  const relationNote={duplicate:"同一事件的另一条来源，可用于交叉核对。",reprint:"转载内容应回到原始出处核对。",update:"后续变化需分别核对发布时间与使用条件。"};
  const methods = catalog.methods.filter((method) =>
    update.taskIds.includes(method.taskId),
  );
  const suites = catalog.suites.filter((suite) =>
    update.taskIds.includes(suite.taskId),
  );
  return (
    <div className="container research-page">
      <div className="update-reading">
        <ResearchBreadcrumbs
          items={[
            { label: "发现新用法", href: "/discover" },
            { label: "用法详情" },
          ]}
        />
        <header className="page-head">
          <ResearchBadge status={update.verification} />
          <h1>{update.title}</h1>
          <div className="update-byline">
            <span>{source?.name ?? "出处待核对"}</span>
            <span>原始日期 {dateLabel(update.publishedAt, "未记录")}</span>
            <span>本站整理 {dateLabel(update.updatedAt, "未记录")}</span>
          </div>
        </header>
        <p className="update-intro">{update.summary}</p>
        <section className="update-reading-section">
          <h2>变化是什么</h2>
          <p>{update.changes}</p>
          <a
            href={update.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="research-shortcut"
          >
            查看原始来源
            <ArrowUpRight size={15} />
          </a>
        </section>
        <section className="update-reading-section">
          <h2>可以怎样小样尝试</h2>
          <ol>
            {update.steps.map((step, index) => (
              <li key={`${index}-${step}`}>{step}</li>
            ))}
          </ol>
        </section>
        <section className="update-reading-section">
          <h2>先留意这些限制</h2>
          <ul>
            {update.limitations.map((item, index) => (
              <li key={`${index}-${item}`}>{item}</li>
            ))}
          </ul>
          {update.verification !== "tested" && (
            <p className="notice warning">
              这里是有出处的研究线索，尚未证明产品在你的条件下可用。请勿上传私密材料，先用公开或脱敏小样。
            </p>
          )}
        </section>
        {methods.length > 0 && (
          <section className="evaluation-section">
            <div className="section-head">
              <h2>接着看完整做法</h2>
            </div>
            <div className="research-related-list">
              {methods.map((method) => (
                <Link key={method.id} href={`/methods/${method.slug}`}>
                  {method.title}
                  <ArrowRight size={16} />
                </Link>
              ))}
            </div>
          </section>
        )}
        {suites.length > 0 && (
          <section className="evaluation-section">
            <div className="section-head">
              <h2>同任务的评测与候选方案</h2>
            </div>
            <div className="research-related-list">
              {suites.map((suite) => (
                <Link key={suite.id} href={`/evaluations/${suite.slug}`}>
                  {suite.title}
                  <ArrowRight size={16} />
                </Link>
              ))}
            </div>
          </section>
        )}
        {update.productIds.length > 0 && (
          <section className="evaluation-section">
            <div className="section-head">
              <h2>相关产品</h2>
            </div>
            <div className="research-related-list">
              {update.productIds.map((id) => {
                const product = catalog.products.find((item) => item.id === id);
                return product ? (
                  <Link key={id} href={`/tools/${product.slug}`}>
                    {product.name}
                    <ArrowRight size={16} />
                  </Link>
                ) : null;
              })}
            </div>
          </section>
        )}
        {relatedSources.length>0&&<section className="evaluation-section"><div className="section-head"><h2>同一事件的其他出处</h2></div><div className="related-source-grid">{relatedSources.map((related,index)=>{const relatedSource=catalog.sources.find(item=>item.id===related.sourceId);return <article className="related-source-card" key={`${related.sourceId}-${index}`}><div><strong>{relatedSource?.name||"来源资料待补充"}</strong><span className="badge neutral">{relationLabel[related.relation]}</span></div><p>{relationNote[related.relation]}</p><a className="research-shortcut" href={related.sourceUrl} target="_blank" rel="noopener noreferrer">查看关联来源<ArrowUpRight size={14}/></a></article>;})}</div></section>}
        <section className="evaluation-section">
          <div className="section-head">
            <h2>来源与许可说明</h2>
          </div>
          <SourceRegister ids={[update.sourceId,...relatedSources.map(item=>item.sourceId)]} catalog={catalog} />
        </section>
      </div>
    </div>
  );
}
