import { ByQuery } from "@/components/by-query";
import { getCatalog } from "@/lib/content";
import { queryOf } from "@/lib/mode";
import { getEvaluationReport } from "@/server/evaluation";
import { EvaluationsView } from "@/views/evaluations";
import type { RawQuery } from "@/views/query";
import "@/components/evaluation.css";

export const metadata = { title: "测评数据", description: "三十五项真人盲测的全部型号，加上二十多张单篇测评的图。谁测的、哪天测的、有多可信，全部写明。" };
export default async function EvaluationsPage({ searchParams }: { searchParams: Promise<RawQuery> }) {
  const [catalog, raw] = await Promise.all([getCatalog(), queryOf(searchParams)]);
  return <ByQuery view="evaluations"><EvaluationsView raw={raw} catalog={catalog} reports={Object.fromEntries(catalog.suites.map(suite => [suite.id, getEvaluationReport(suite.id)]))} /></ByQuery>;
}
