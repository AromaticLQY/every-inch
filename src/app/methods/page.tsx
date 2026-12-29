import type { Metadata } from "next";
import { ByQuery } from "@/components/by-query";
import { getCatalog } from "@/lib/content";
import { queryOf } from "@/lib/mode";
import { MethodsView } from "@/views/methods";
import type { RawQuery } from "@/views/query";

export const metadata: Metadata = { title: "照着做", description: "会议记录变待办、表格去重、写带出处的简报……每件事都有练手材料、提示词和检查办法，十几分钟走完一遍。" };
export default async function MethodsPage({ searchParams }: { searchParams: Promise<RawQuery> }) {
  const [catalog, raw] = await Promise.all([getCatalog(), queryOf(searchParams)]);
  return <ByQuery view="methods"><MethodsView raw={raw} catalog={catalog} /></ByQuery>;
}
