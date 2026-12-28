import type { Metadata } from "next";
import Link from "next/link";
import { LocalBoard } from "@/components/local-board";
import { LEVELS, LOCAL_FETCHED, localRows, SQUEEZE, TOP_NOW } from "@/lib/local";
import { readPc, SYSTEM } from "@/lib/local-fit";
import { shareCard } from "@/lib/site";
import "@/app/styles/local.css";

export const metadata: Metadata = { title: "你的电脑，能跑哪款", description: "拉到你电脑的内存或显存，看装得下的开源模型里谁考得最好，连安装命令一起给。", openGraph: shareCard() };
const date = (iso: string) => `${Number(iso.slice(5, 7))} 月 ${Number(iso.slice(8))} 日`;
export default async function LocalPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const start = readPc(await searchParams);
  return <div className="container list-page">
    <header className="page-top local-top" data-tone="tape"><h1>你的电脑，能跑哪款</h1><p className="page-lead">模型装在自己电脑上，材料就不用发给别人。拉一下尺子，看装得下的里面谁最强。</p></header>
    <LocalBoard rows={localRows} levels={LEVELS} start={start} />
    <section className="part" aria-labelledby="local-how"><header><h2 id="local-how">先知道这几件事</h2></header><dl className="facts">
      <div><dt>和网上的差多少</dt><dd>网上现在最强的是 {TOP_NOW.name}，综合考试 {TOP_NOW.score} 分。图上的横线，是网上最强的模型那时候的水平。</dd></div>
      <div><dt>分数是谁的</dt><dd>考试多半考的是没压缩过的原版，装到自己电脑上的是压缩过的，会低一点。{SQUEEZE && `Muse Glimmer 1.5 两种都考过：原版 ${SQUEEZE.full}，压缩版 ${SQUEEZE.small}，这里用的是压缩版的分。`}</dd></div>
      <div><dt>占多少怎么算的</dt><dd>文件大小再加两成，这是 <a href="https://huggingface.co/docs/accelerate/main/en/usage_guides/model_size_estimator" target="_blank" rel="noopener noreferrer">Hugging Face 给的估法</a>。留给系统的 {SYSTEM} GB 是我们估的。一次读很长的材料，还要再多占。</dd></div>
      <div><dt>显存不够会怎样</dt><dd>多半也能跑，装不下的部分会挪到内存里，慢很多。</dd></div>
      <div><dt>材料真的不出去吗</dt><dd>按上面的命令装，在本机跑，不出去。Ollama 自己的单子里还有云端模型，选了那种，材料就会传出去。</dd></div>
      <div><dt>不想对着黑窗口</dt><dd>装一个聊天窗口接上它：<Link href="/open-source">开源工具</Link>里的 Cherry Studio 和 Open WebUI 都行。</dd></div>
    </dl><p className="source-line">文件大小是 {date(LOCAL_FETCHED)}从 <a href="https://huggingface.co" target="_blank" rel="noopener noreferrer">Hugging Face</a> 和<a href="https://modelscope.cn" target="_blank" rel="noopener noreferrer">魔搭</a>读的，成绩见<Link href="/models">型号库</Link>。我们没有逐款装过。</p></section>
  </div>;
}
