import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCatalog } from "@/lib/content";
import { MethodRows, UpdateDate } from "@/components/cards";
import { live } from "@/lib/live";

type Props = { params: Promise<{ slug: string }> };
const RELATION = { duplicate: "同一件事的另一个来源", reprint: "转载", update: "后续更新" };
export const generateStaticParams = async () => (await getCatalog()).updates.map(item => ({ slug: item.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [catalog, { slug }] = await Promise.all([getCatalog(), params]);
  const item = catalog.updates.find(entry => (entry.slug === slug || entry.id === slug) && entry.status === "published");
  return { title: item?.title ?? "用法详情", description: item?.summary };
}
export default async function DiscoverDetailPage({ params }: Props) {
  await live();
  const [catalog, { slug }] = await Promise.all([getCatalog(), params]);
  const update = catalog.updates.find(item => (item.slug === slug || item.id === slug) && item.status === "published");
  if (!update) notFound();
  const methods = catalog.methods.filter(item => update.taskIds.includes(item.taskId)), products = catalog.products.filter(item => update.productIds.includes(item.id));
  const source = catalog.sources.find(item => item.id === update.sourceId), related = update.relatedSources ?? [];
  return <article className="container article">
    <header className="page-top"><nav className="crumbs" aria-label="当前位置"><Link href="/discover">最近变化</Link>{products.map(item => <Link key={item.id} href={`/tools/${item.slug}`}>{item.name}</Link>)}</nav><h1>{update.title}</h1><p className="page-lead">{update.summary}</p></header>
    <section><h2>变了什么</h2><p>{update.changes}</p><p className="source-line"><a href={update.sourceUrl} target="_blank" rel="noopener noreferrer">{source?.name ?? "原始来源"}</a>，<UpdateDate update={update} catalog={catalog} /></p></section>
    <section><h2>怎么试</h2><ol className="plain">{update.steps.map(step => <li key={step}>{step}</li>)}</ol></section>
    <section><h2>先知道这些</h2><ul className="plain">{update.limitations.map(item => <li key={item}>{item}</li>)}{update.verification !== "tested" && <li>以上来自官方说明，我们还没有自己测过。</li>}</ul></section>
    {related.length > 0 && <section><h2>别的出处</h2><ul className="plain">{related.map((item, index) => <li key={`${item.sourceId}-${index}`}><a className="ref" href={item.sourceUrl} target="_blank" rel="noopener noreferrer">{catalog.sources.find(entry => entry.id === item.sourceId)?.name ?? "来源"}</a>，{RELATION[item.relation]}</li>)}</ul></section>}
    {methods.length > 0 && <section><h2>用在这件事上</h2><MethodRows methods={methods.slice(0, 2)} catalog={catalog} /></section>}
  </article>;
}
