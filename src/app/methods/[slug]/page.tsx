import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getCatalog, getMethodVersion } from "@/lib/content";
import { MethodDetail } from "@/components/method-detail";
import { legacyMethodRedirect, safeMethodReturn } from "@/lib/method-paths";
import { queryOf } from "@/lib/mode";

type MethodPageProps = { params: Promise<{ slug: string }>; searchParams: Promise<{ version?: string; from?: string }> };
export const generateStaticParams = async () => (await getCatalog()).methods.map(item => ({ slug: item.slug }));
export async function generateMetadata({ params, searchParams }: MethodPageProps): Promise<Metadata> {
  const [{ slug }, query, catalog] = await Promise.all([params, queryOf(searchParams), getCatalog()]);
  const current = catalog.methods.find(method => method.slug === slug || method.id === slug);
  if (!current) return { title: "方法详情" };
  const method = query.version === undefined ? current : await getMethodVersion(current.id, Number(query.version));
  return { title: method?.title ?? "方法详情", description: method?.summary };
}
export default async function MethodPage({ params, searchParams }: MethodPageProps) {
  const [{ slug }, query, catalog] = await Promise.all([params, queryOf(searchParams), getCatalog()]);
  const alias = legacyMethodRedirect(slug, query);
  if (alias) redirect(alias);
  const current = catalog.methods.find(item => item.slug === slug || item.id === slug);
  if (!current) notFound();
  const method = query.version === undefined ? current : await getMethodVersion(current.id, Number(query.version));
  if (!method) notFound();
  return <MethodDetail method={method} catalog={catalog} currentVersion={current.version} returnTo={safeMethodReturn(query.from)} />;
}
