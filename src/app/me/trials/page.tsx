import type { Metadata } from "next";
import { TrialsArea } from "@/components/trials-area";
import { getCatalog } from "@/lib/content";
import { live } from "@/lib/live";
import { starters } from "@/lib/starters";

export const metadata: Metadata = { title: "我的记录", robots: { index: false } };
export default async function TrialsPage() {
  await live();
  return <TrialsArea starters={starters()} methods={(await getCatalog()).methods} />;
}
