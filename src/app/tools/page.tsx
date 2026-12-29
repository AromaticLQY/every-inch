import { ByQuery } from "@/components/by-query";
import { getCatalog } from "@/lib/content";
import { queryOf } from "@/lib/mode";
import type { RawQuery } from "@/views/query";
import { ToolsView } from "@/views/tools";
import "@/app/styles/tools.css";

export const metadata = { title: "工具库", description: "几十款 AI 工具各适合做什么，多少钱，材料会不会被拿去训练，做出来的东西能不能商用。" };
export default async function ToolsPage({ searchParams }: { searchParams: Promise<RawQuery> }) {
  const [catalog, raw] = await Promise.all([getCatalog(), queryOf(searchParams)]);
  return <ByQuery view="tools"><ToolsView raw={raw} catalog={catalog} /></ByQuery>;
}
