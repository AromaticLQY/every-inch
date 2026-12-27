import type { Metadata } from "next";
import { getCatalog } from "@/lib/content";
import { PersonalArea } from "@/components/personal-area";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "我的收藏", robots: { index: false } };
export default async function SavedPage() { const catalog = await getCatalog(); return <PersonalArea methods={catalog.methods} tab="saved" />; }
