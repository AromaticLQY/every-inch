import type { Metadata } from "next";
import { ByQuery } from "@/components/by-query";
import { joinNames } from "@/lib/arena";
import { getCatalog } from "@/lib/content";
import { queryOf } from "@/lib/mode";
import type { RawQuery } from "@/views/query";
import { lineUp, versusTitle, VersusView } from "@/views/versus";
import "@/app/styles/versus.css";

type Props = { searchParams: Promise<RawQuery> };
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const [catalog, raw] = await Promise.all([getCatalog(), queryOf(searchParams)]);
  return { title: versusTitle(raw, catalog), description: `${joinNames(lineUp(raw, catalog).sides.map(item => item.name))}在真人盲测里各排第几，考试考得怎么样，多少钱，什么时候选哪个。` };
}
export default async function VersusPage({ searchParams }: Props) {
  const [catalog, raw] = await Promise.all([getCatalog(), queryOf(searchParams)]);
  return <ByQuery view="versus"><VersusView raw={raw} catalog={catalog} /></ByQuery>;
}
