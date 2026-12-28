import { getCatalog } from "@/lib/content";
import { PersonalArea } from "@/components/personal-area";
import Link from "next/link";
import { starters } from "@/lib/starters";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "我的记录", robots: { index: false } };
export default async function TrialsPage({ searchParams }: { searchParams: Promise<{ method?: string; version?: string }> }) {
  const [catalog, query] = await Promise.all([getCatalog(), searchParams]);
  const version = query.version && /^\d+$/.test(query.version) ? Number(query.version) : undefined;
  if (query.version && (!version || !Number.isSafeInteger(version))) return <div className="container account-page"><section className="panel empty-state"><h1>方法版本号无效</h1><p>没有替换成其他版本。请回到方法详情，再开始试用。</p><Link className="button secondary" href="/methods">看所有方法</Link></section></div>;
  return <PersonalArea starters={starters()} methods={catalog.methods} initialMethod={query.method} initialVersion={version} tab="trials" />;
}
