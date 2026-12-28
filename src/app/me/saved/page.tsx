import type { Metadata } from "next";
import { getCatalog } from "@/lib/content";
import { PersonalArea } from "@/components/personal-area";
import { quickest, starters } from "@/lib/starters";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "我的收藏", robots: { index: false } };
export default async function SavedPage() { const catalog = await getCatalog(); return <PersonalArea starters={starters()} quick={quickest(catalog)} methods={catalog.methods} tab="saved" />; }
