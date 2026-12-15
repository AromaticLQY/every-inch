import type { Metadata } from "next";
import Link from "next/link";
import { getCatalog } from "@/lib/content";
import { profile } from "@/lib/history";
import { chosenSides, sidesFrom } from "@/lib/versus";
import { BlindTest } from "@/components/blind-test";
import { ASKS } from "../../../content/blind";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "自己测一遍", description: "同一句话问几个 AI，把答案贴回来，盖住名字选。选完再看是谁写的。" };
const single = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;

export default async function BlindPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [catalog, query] = await Promise.all([getCatalog(), searchParams]);
  const all = sidesFrom(catalog.products).filter(item => item.org || catalog.products.some(product => product.id === item.product && product.category === "AI 助手"));
  const sides = [...all.map(({ key, name, home, org, product }) => ({ key, name, home, compare: org && key, url: catalog.products.find(item => item.id === product)?.url })), { key: "jimeng", name: "即梦", home: true }, { key: "midjourney", name: "Midjourney", home: false }];
  // 只会画图的来了，题就换成画图；豆包画图用的是即梦。
  const asked = [...new Set((single(query.t) ?? "").split(",").filter(key => sides.some(item => item.key === key)))].slice(0, 4), named = asked.length > 1 ? asked : chosenSides(all, query.t ? query : { t: "kimi,qianwen" }).map(item => item.key);
  const draws = (key: string) => { const org = all.find(item => item.key === key)?.org, results = org ? profile(org) : []; return key === "jimeng" || key === "midjourney" || (results.length > 0 && results.every(item => item.sheet.test.medium !== "text")); }, picture = named.some(draws);
  const first = [...new Set(named.map(key => picture && key === "doubao" ? "jimeng" : key))], wanted = single(query.ask), start = picture ? "picture" : wanted ? ASKS.find(item => item.id === wanted || item.scene === wanted)?.id : undefined;
  return <div className="container list-page">
    <header className="page-top"><h1>盖住名字，你还选它吗</h1><p className="page-lead">榜单说的是大家的口味。拿你手上的事，自己盲测一遍。</p></header>
    <BlindTest key={`${first.join()}-${start ?? ""}`} sides={sides} first={first} asks={ASKS} start={start} fresh={Boolean(query.t || query.ask)} />
    <section className="part" aria-labelledby="blind-why"><header><h2 id="blind-why">为什么要盖住名字</h2></header><div className="method-list">
      <h3>看见名字，心里就先打分了</h3><p>觉得谁有名，就容易觉得谁写得好。遮住以后，比的才是答案本身。</p>
      <h3>一题说明不了什么</h3><p>抛硬币连着三次正面，也很平常。同一款连赢五题左右，才不太像碰巧。</p>
      <h3>换着事情测</h3><p>写文案选它，不等于看表格也该选它。一类事测一轮，分开看。大样本的排名怎么来的，<Link href="/method">写在这里</Link>。</p>
    </div></section>
  </div>;
}
