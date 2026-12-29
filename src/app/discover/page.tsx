import { ByQuery } from "@/components/by-query";
import { getCatalog } from "@/lib/content";
import { queryOf } from "@/lib/mode";
import { getPublicFreshness } from "@/server/source-freshness";
import { DiscoverView } from "@/views/discover";
import type { RawQuery } from "@/views/query";
import "@/app/styles/models.css";
import "@/app/styles/learn.css";

export const metadata = { title: "最近变化", description: "国内外的差距大了还是小了，这个月榜上动了什么，站里的推荐要不要跟着换。" };
export default async function DiscoverPage({ searchParams }: { searchParams: Promise<RawQuery> }) {
  const [catalog, raw] = await Promise.all([getCatalog(), queryOf(searchParams)]);
  return <ByQuery view="discover"><DiscoverView raw={raw} catalog={catalog} freshness={getPublicFreshness()} /></ByQuery>;
}
