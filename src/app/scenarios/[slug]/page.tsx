import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCatalog, getEvaluation } from "@/lib/content";
import { MethodRows } from "@/components/cards";
import { EvaluationRow } from "@/components/discovery-cards";
import { live } from "@/lib/live";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () => (await getCatalog()).scenarios.map(item => ({ slug: item.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [catalog, { slug }] = await Promise.all([getCatalog(), params]);
  const item = catalog.scenarios.find(entry => entry.slug === slug || entry.id === slug);
  return { title: item?.title ?? "场景", description: item ? `${item.summary}。这类事有哪些现成做法，先试哪个 AI。` : undefined };
}
export default async function ScenarioPage({ params }: Props) {
  await live();
  const [{ slug }, catalog] = await Promise.all([params, getCatalog()]);
  const scenario = catalog.scenarios.find(item => item.slug === slug || item.id === slug);
  if (!scenario) notFound();
  const tasks = new Set(catalog.tasks.filter(item => item.scenarioId === scenario.id).map(item => item.id));
  const methods = catalog.methods.filter(item => tasks.has(item.taskId)), suites = catalog.suites.filter(item => tasks.has(item.taskId));
  const reports = await Promise.all(suites.map(suite => getEvaluation(suite.id)));
  return <div className="container list-page">
    <header className="page-top"><h1>{scenario.title}</h1><p className="page-lead">{scenario.summary}</p><nav className="words" aria-label="别的场景"><Link href="/methods">全部</Link>{catalog.scenarios.map(item => <Link key={item.id} href={`/scenarios/${item.slug}`} aria-current={item.id === scenario.id ? "page" : undefined}>{item.title}</Link>)}</nav></header>
    <section className="part" aria-labelledby="do-title"><header><h2 id="do-title">照着做</h2></header><MethodRows methods={methods} catalog={catalog} /></section>
    <section className="part" aria-labelledby="exam-title"><header><h2 id="exam-title">这类事，我们会这样考 AI</h2></header><ul className="rows">{suites.flatMap((suite, index) => { const report = reports[index]; return report ? [<EvaluationRow key={suite.id} suite={suite} report={report} catalog={catalog} />] : []; })}</ul></section>
  </div>;
}
