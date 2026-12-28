import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/ui";
import { ToolMark } from "@/components/tool-mark";
import { CARD_NAME, DATA_NAME, LEVEL_NAME, OSS_FETCHED, ossHref, ossMatch, ossRows, READ, readOssQuery, repoUrl, starsText, type OssQuery } from "@/lib/oss";
import { shareCard } from "@/lib/site";
import { OSS_FIRST, OSS_GROUPS } from "../../../content/oss";
import { PICKS } from "../../../content/picks";
import "@/app/styles/oss.css";

export const metadata: Metadata = { title: "开源工具", description: "能装在自己电脑上的开源 AI 工具：做什么用、好不好装、要不要显卡、材料会不会传出去、能不能商用。", openGraph: shareCard() };
const date = (iso: string) => `${Number(iso.slice(5, 7))} 月 ${Number(iso.slice(8))} 日`;
export default async function OpenSourcePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = readOssQuery(await searchParams), rows = ossRows.filter(item => ossMatch(item, query)), filtered = Object.keys(query).length > 0;
  const toggle = <K extends keyof OssQuery>(key: K, value: OssQuery[K], label: string) => { const on = query[key] === value, next = { ...query, [key]: on ? undefined : value }; return <Link key={label} href={ossHref(next)} scroll={false} aria-current={on ? "true" : undefined}>{label}<span>{ossRows.filter(item => ossMatch(item, { ...query, [key]: value })).length}</span></Link>; };
  return <div className="container list-page">
    <header className="page-top" data-tone="ink"><h1>装在自己电脑上的 AI 工具</h1><p className="page-lead">{ossRows.length} 个开源项目，都不收软件钱。配置和许可证读的是各家自己写的原文，我们没有逐个装过。想看电脑装得下哪款模型，去<Link href="/local">拉一下尺子</Link>。</p></header>

    {!filtered && <section className="oss-first" aria-labelledby="first-title"><h2 id="first-title">你是哪种情况？</h2><ul>{OSS_FIRST.map(item => { const tool = ossRows.find(row => row.id === item.tool)!; return <li key={item.when}><a href={`#${item.tool}`}><span>{item.when}</span><b><ToolMark name={tool.name} size={26} />{tool.name}</b><small>{item.because}</small></a></li>; })}</ul></section>}

    <nav className="oss-filter" aria-label="筛选"><div>{(Object.keys(LEVEL_NAME) as (keyof typeof LEVEL_NAME)[]).map(level => toggle("level", level, LEVEL_NAME[level]))}</div><div>{toggle("card", "no", CARD_NAME.no)}{toggle("data", "stay", DATA_NAME.stay)}</div>{filtered && <Link className="oss-clear" href="/open-source" scroll={false}>清掉筛选</Link>}</nav>
    <p className="sr-only" role="status">{filtered ? `符合的有 ${rows.length} 个` : `一共 ${rows.length} 个`}</p>

    {rows.length ? OSS_GROUPS.map(group => { const items = rows.filter(item => item.group === group.id); return items.length > 0 && <section key={group.id} className="oss-group" aria-labelledby={`oss-${group.id}`}><header><h2 id={`oss-${group.id}`}>{group.title}</h2><p>{group.lead}</p></header>
      <ul className="oss">{items.map(item => <li key={item.id} id={item.id}>
        <div className="oss-name"><ToolMark name={item.name} size={40} /><div><h3><a href={repoUrl(item.repo)} target="_blank" rel="noopener noreferrer">{item.name}</a></h3><p>{item.does}</p>
          {item.scenes.length > 0 && <p className="oss-uses">{item.scenes.map(slug => <Link key={slug} href={`/picks/${slug}`}>{PICKS.find(pick => pick.slug === slug)!.title}</Link>)}</p>}</div></div>
        <div className="oss-how"><p className="oss-tags"><span data-easy={item.level === "easy" || undefined}>{LEVEL_NAME[item.level]}</span><span>{CARD_NAME[item.card]}</span><span>{DATA_NAME[item.data]}</span></p><p>{item.needs}</p><p><b>留心：</b>{item.watch}</p></div>
        <dl><div><dt>许可证</dt><dd>{item.licence}<small>{item.rights}</small></dd></div><div><dt>收藏</dt><dd>{starsText(item.fact.stars)}</dd></div><div><dt>最近一版</dt><dd>{item.version}{item.old && <small>一年多没出新版。</small>}</dd></div></dl>
      </li>)}</ul></section>; }) : <EmptyState title="没有同时符合的" description="少选一个条件再看。" action={<Link className="button" href="/open-source" scroll={false}>清掉筛选</Link>} />}

    <section className="part" aria-labelledby="before-title"><header><h2 id="before-title">装之前，先看三件事</h2></header><dl className="facts">
      <div><dt>从哪儿下载</dt><dd>只从项目自己的页面点进去。有的项目会搬家：GPT-SoVITS 就换过地址，旧地址上现在只剩一份拷贝。</dd></div>
      <div><dt>要花什么钱</dt><dd>软件免费。接网上的模型按用量付钱；在本机跑，花的是电费和一块好显卡。</dd></div>
      <div><dt>收藏数说明什么</dt><dd>说明有多少人关注，说明不了好不好用。更该看最近一版是哪天出的，还有没有人在管。</dd></div>
    </dl><p className="source-line oss-source">说明和许可证是 {date(READ)}读的，收藏数和版本是 {date(OSS_FETCHED)}从 <a href="https://github.com" target="_blank" rel="noopener noreferrer">GitHub</a> 取的。只想打开就用，去<Link href="/tools">工具库</Link>。</p></section>
  </div>;
}
