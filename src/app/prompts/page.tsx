import type { Metadata } from "next";
import Link from "next/link";
import { PromptShelf } from "@/components/prompt-shelf";
import { getCatalog } from "@/lib/content";
import { USE_NAME, type PromptUse } from "@/lib/prompt-search";
import { promptShelf } from "@/lib/prompts";
import { shareCard } from "@/lib/site";
import "@/app/styles/prompts.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "提示词，填完就走", description: "13 件事的整套提示词：能搜，空着的地方当场填，填完一键复制。", openGraph: shareCard() };
const USES: Record<string, [string, string]> = { "claim-to-source": ["cited-brief", "在简报里用一次"], "csv-verified-export": ["csv-clean", "清表格时用一次"] };
const one = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;
export default async function PromptsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [catalog, raw] = await Promise.all([getCatalog(), searchParams]), items = promptShelf(), use = one(raw.use), scenes = new Set(items.map(item => item.scene)).size;
  return <div className="container list-page">
    <header className="page-top" data-tone="ink"><h1>提示词，填完就走</h1><p className="page-lead">{items.length} 条，配 {scenes} 件事。空着的地方当场填，填完复制，贴给 AI。</p></header>
    <PromptShelf items={items} start={{ q: (one(raw.q) ?? "").slice(0, 60), use: use && Object.hasOwn(USE_NAME, use) ? use as PromptUse : null }} />
    <section className="part" aria-labelledby="shelf-drill"><header><h2 id="shelf-drill">想先拿假材料练一遍</h2><p>这几篇自带练手材料，做完还会替你把答案和原文对一遍。</p></header>
      <ul className="shelf-methods">{catalog.methods.map(method => <li key={method.id}><Link href={`/methods/${method.slug}#steps`}>{method.title}</Link></li>)}</ul></section>
    {catalog.skills.map(skill => <section className="part" id={skill.id} key={skill.id} aria-labelledby={`${skill.id}-title`}><header><h2 id={`${skill.id}-title`}>{skill.title}</h2><Link className="go" href={USES[skill.id] ? `/methods/${USES[skill.id][0]}#steps` : "/methods"}>{USES[skill.id]?.[1] ?? "看所有方法"}</Link></header>
      <dl className="facts"><div><dt>给它</dt><dd>{skill.input}</dd></div><div><dt>拿到</dt><dd>{skill.output}</dd></div><div><dt>当心</dt><dd>{skill.risk}</dd></div><div><dt>坏了怎么办</dt><dd>{skill.recovery}</dd></div></dl></section>)}
  </div>;
}
