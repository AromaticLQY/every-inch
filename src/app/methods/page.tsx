import type { Metadata } from "next";
import Link from "next/link";
import Form from "next/form";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { getCatalog, getMethods } from "@/lib/content";
import { MethodRows } from "@/components/cards";
import { EmptyState } from "@/components/ui";
import { methodsPath, normalizeMethodQuery } from "@/lib/method-paths";

type Query = Record<string, string | string[] | undefined>;
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "照着做" };
const NAMES: Record<string, string> = { verification: "验证状态", scenario: "场景", task: "任务", difficulty: "难度", maxMinutes: "时间", budget: "预算", language: "语言", privacy: "材料", input: "手上有", output: "想得到", q: "搜索" };
const LABELS: Record<string, string> = { beginner: "入门", intermediate: "要点经验", free: "免费版能试", paid: "可能要付费", unknown: "还不确定", "public-only": "只用公开材料", local: "在自己电脑上处理", "zh-CN": "中文", en: "英文", "15": "15 分钟内", "20": "20 分钟内", "30": "30 分钟内" };

export default async function MethodsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const [catalog, raw] = await Promise.all([getCatalog(), searchParams]);
  const query = normalizeMethodQuery(raw);
  const methods = await getMethods({ ...query, maxMinutes: query.maxMinutes ? Number(query.maxMinutes) : undefined });
  const selected = Object.entries(query), here = methodsPath(query), extra = selected.filter(([key]) => !["q", "scenario"].includes(key));
  const without = (key: string) => { const next = { ...query }; delete next[key]; return methodsPath(next); };
  const label = (key: string, value: string) => catalog.tasks.find(item => item.id === value)?.title ?? catalog.scenarios.find(item => item.id === value)?.title ?? LABELS[value] ?? (key === "maxMinutes" ? `${value} 分钟内` : value);
  const select = (key: string, all: string, options: [string, string][]) => <label><span>{NAMES[key]}</span><select name={key} defaultValue={query[key] ?? ""}><option value="">{all}</option>{options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select></label>;
  return <div className="container list-page">
    <header className="page-top"><h1>手上这件事，怎么交给 AI</h1>
      <Form action="/methods" className="search-bar" role="search"><Search size={20} aria-hidden="true" /><label className="sr-only" htmlFor="method-query">搜方法</label><input key={query.q ?? ""} id="method-query" name="q" defaultValue={query.q} placeholder="会议、去重、商品文案…" maxLength={200} autoComplete="off" />{selected.filter(([key]) => key !== "q").map(([key, value]) => <input key={key} type="hidden" name={key} value={value} />)}<button className="button" type="submit">找</button></Form>
    </header>
    <div className="filter-row">
      <nav className="words" aria-label="按场景看"><Link href={without("scenario")} aria-current={query.scenario ? undefined : "page"}>全部</Link>{catalog.scenarios.map(item => <Link key={item.id} href={methodsPath({ ...query, scenario: item.id })} aria-current={query.scenario === item.id ? "page" : undefined}>{item.title}</Link>)}</nav>
      <details className="filter-drawer" open={extra.length > 0}><summary><SlidersHorizontal size={16} aria-hidden="true" />更多条件{extra.length > 0 && <b>{extra.length}</b>}</summary><Form action="/methods">
        {select("maxMinutes", "多久都行", [["15", "15 分钟内"], ["20", "20 分钟内"], ["30", "30 分钟内"]])}
        {select("difficulty", "都看看", [["beginner", "入门"], ["intermediate", "要点经验"]])}
        {select("budget", "都看看", [["free", "免费版能试"], ["paid", "可能要付费"], ["unknown", "还不确定"]])}
        {select("privacy", "都看看", [["public-only", "只用公开材料"], ["local", "在自己电脑上处理"], ["unknown", "还不确定"]])}
        <label><span>{NAMES.input}</span><input name="input" defaultValue={query.input} placeholder="例如：会议、CSV" /></label>
        <label><span>{NAMES.output}</span><input name="output" defaultValue={query.output} placeholder="例如：待办、规格表" /></label>
        {["q", "scenario", "task", "language", "verification"].filter(key => query[key]).map(key => <input key={key} type="hidden" name={key} value={query[key]} />)}
        <button type="submit" className="button">按这些找</button>
      </Form></details>
    </div>
    {extra.length + (query.q ? 1 : 0) > 0 && <div className="chips" aria-label="已选条件">{selected.filter(([key]) => key !== "scenario").map(([key, value]) => <Link key={key} href={without(key)} aria-label={`去掉${NAMES[key]}`}>{NAMES[key]}：{label(key, value)}<X size={14} aria-hidden="true" /></Link>)}<Link className="chips-clear" href="/methods">全部清掉</Link></div>}
    {methods.length ? selected.length ? <MethodRows methods={methods} catalog={catalog} returnTo={here} level="h2" />
      : catalog.scenarios.map(scenario => { const tasks = new Set(catalog.tasks.filter(item => item.scenarioId === scenario.id).map(item => item.id)), group = methods.filter(item => tasks.has(item.taskId)); return group.length ? <section className="part" key={scenario.id} aria-labelledby={`group-${scenario.id}`}><header><h2 id={`group-${scenario.id}`}>{scenario.title}</h2><p>{scenario.summary}</p></header><MethodRows methods={group} catalog={catalog} /></section> : null; })
      : <EmptyState title="没有同时符合这些条件的方法" description="去掉一个条件再看看。" action={<div className="empty-actions">{selected.slice(0, 3).map(([key]) => <Link key={key} className="button secondary" href={without(key)}>去掉“{NAMES[key]}”</Link>)}</div>} />}
    {!selected.length && <div className="page-end"><p>拿不准先做哪件？</p><Link className="go" href="/routes">看三条路线</Link></div>}
  </div>;
}
