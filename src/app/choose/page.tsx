import Link from "next/link";
import { Chooser } from "@/components/chooser";
import { DataAge } from "@/components/data-age";
import { boardFile } from "@/lib/all-boards";
import { testOf } from "@/lib/arena-tests";
import { CAPS, isFree, MOST_TASKS, PRESETS, type Fact, type Needs } from "@/lib/choose";
import { getCatalog } from "@/lib/content";
import { MAKERS, productName, type Medium } from "@/lib/makers";
import { ALL } from "@/lib/models";
import { productOf } from "@/lib/tools";
import "@/app/styles/choose.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "帮我挑", description: "说清要它做什么、有什么条件，从三十五项公开成绩里算出先试哪个，也写明为什么不是别的。" };
export default async function ChoosePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [raw, catalog] = await Promise.all([searchParams, getCatalog()]), one = (key: string) => { const value = raw[key]; return (Array.isArray(value) ? value[0] : value) ?? ""; };
  const asked = [...new Set(one("for").split(","))].filter(id => testOf(id)).slice(0, MOST_TASKS), tasks = asked.length ? asked : PRESETS[0].tasks, cap = Number(one("cap"));
  const start: Needs = { tasks, star: tasks.includes(one("star")) ? one("star") : null, way: one("way") === "api" ? "api" : "app", home: one("home") === "1", free: one("free") === "1", sell: one("sell") === "1", open: one("open") === "1", long: one("long") === "1", cap: CAPS.some(([value]) => value === cap) ? cap : 0 };
  const facts = Object.fromEntries(Object.keys(MAKERS).flatMap(org => [...new Set((["text", "image", "video"] as Medium[]).map(medium => productName(org, medium)))].map((name): [string, Fact] => { const product = catalog.products.find(item => item.id === productOf(name)); return [name, { key: product?.slug ?? org, free: isFree(product?.pricing ?? null), commercial: product?.commercial ?? null, pricing: product?.pricing ?? null }]; })));
  return <div className="container list-page">
    <header className="page-top" data-tone="tape"><h1>帮我挑一个</h1><p className="page-lead">选要它做什么、有什么条件。答案从公开成绩里算出来，为什么是它、为什么不是别的，都写在旁边。</p></header>
    <DataAge />
    <Chooser start={start} files={Object.fromEntries(tasks.map(id => [id, boardFile(id)!]))} facts={facts} models={ALL.map(({ slug, name, org, open, context, cost }) => ({ slug, name, org, open, context, cost }))} />
    <section className="part" aria-labelledby="how-title"><header><h2 id="how-title">这个答案怎么算的</h2></header>
      <dl className="metric-list"><div><dt>成绩</dt><dd>每件事用一项真人盲测。第一名算 100，排在正中间的算 50，其余按差距折算，几件事取平均。<span>条越长越好，加了星的算双份。</span></dd></div><div><dt>第一梯队</dt><dd>算上误差，和第一名分不出高下的都算。<span>差几分没有意义，哪个顺手用哪个。</span></dd></div><div><dt>条件</dt><dd>价钱和条款是从各家官网一条条核的。<span>没核到的不会当成符合，会写明卡在哪里。</span></dd></div><div><dt>算不出来的</dt><dd>界面顺不顺手、高峰排不排队、客服理不理人，这里都没有。<span>所以才说先试，别一上来就买年费。</span></dd></div></dl>
      <p className="quiet">想看完整的榜，去<Link className="text-inline" href="/evaluations">测评数据</Link>；想按型号和价钱挑，去<Link className="text-inline" href="/models">型号库</Link>。</p></section>
  </div>;
}
