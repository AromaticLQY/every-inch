import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { OssShelf } from "@/components/oss-shelf";
import { OSS_FETCHED, ossRows, READ } from "@/lib/oss";
import { emWidth } from "@/lib/shapes";
import { shareCard } from "@/lib/site";
import { OSS_FIRST, OSS_GROUPS } from "../../../content/oss";
import { PICK_GROUPS, PICKS } from "../../../content/picks";
import "@/app/styles/oss.css";
import { dateText } from "@/lib/dates";
import { live } from "@/lib/live";

/** 条件写在地址里，页面按地址先画好，不能提前打包成一张。 */
export const metadata: Metadata = { title: "开源工具", description: "能装在自己电脑上的开源 AI 工具：做什么用、好不好装、要不要显卡、材料会不会传出去、能不能商用。", openGraph: shareCard() };
export default async function OpenSourcePage() {
  await live();
  const things = PICK_GROUPS.flatMap(group => group.slugs).filter(slug => ossRows.some(item => item.scenes.includes(slug))).map(slug => { const pick = PICKS.find(item => item.slug === slug)!; return { slug, short: pick.short, title: pick.title }; });
  return <div className="container oss-page">
    <header className="page-top"><h1>装在自己电脑上的 AI 工具</h1><p className="page-lead">{ossRows.length} 个开源项目，都不收软件钱。配置和许可证读的是各家自己写的原文，没有逐个装过。想看电脑装得下哪款模型，去<Link href="/local">拉一下尺子</Link>。</p></header>

    <section className="oss-first" aria-label="第一次装，先看这几个"><ul>{OSS_FIRST.map(item => { const tool = ossRows.find(row => row.id === item.tool)!; return <li key={item.when} data-scene={item.scene}><a href={`#${item.tool}`}><span>{item.when}</span><b style={{ "--w": emWidth(tool.name) } as CSSProperties}>{tool.name}</b><small>{item.because}</small></a></li>; })}</ul></section>
    <OssShelf items={ossRows} groups={OSS_GROUPS.map(({ id, title, lead }) => ({ id, title, lead }))} things={things} />

    <section className="part" aria-labelledby="before-title"><header><h2 id="before-title">装之前，先看三件事</h2></header><dl className="facts">
      <div><dt>从哪儿下载</dt><dd>只从项目自己的页面点进去。有的项目会搬家：GPT-SoVITS 就换过地址，旧地址上现在只剩一份拷贝。</dd></div>
      <div><dt>要花什么钱</dt><dd>软件免费。接网上的模型按用量付钱；在本机跑，花的是电费和一块好显卡。</dd></div>
      <div><dt>收藏数说明什么</dt><dd>说明有多少人关注，说明不了好不好用。更该看最近一版是哪天出的，还有没有人在管。</dd></div>
    </dl><p className="source-line oss-source">说明和许可证是 {dateText(READ)}读的，收藏数和版本是 {dateText(OSS_FETCHED)}从 <a href="https://github.com" target="_blank" rel="noopener noreferrer">GitHub</a> 取的。只想打开就用，去<Link href="/tools">工具库</Link>。</p></section>
  </div>;
}
