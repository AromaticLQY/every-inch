import { ByQuery } from "@/components/by-query";
import { getCatalog } from "@/lib/content";
import { queryOf } from "@/lib/mode";
import type { RawQuery } from "@/views/query";
import { searchTitle, SearchView } from "@/views/search";

type Props = { searchParams: Promise<RawQuery> };
export async function generateMetadata({ searchParams }: Props) { return { title: searchTitle(await queryOf(searchParams)), robots: { index: false } }; }
export default async function SearchPage({ searchParams }: Props) {
  const [raw, catalog] = await Promise.all([queryOf(searchParams), getCatalog()]);
  return <ByQuery view="search"><SearchView raw={raw} catalog={catalog} /></ByQuery>;
}
