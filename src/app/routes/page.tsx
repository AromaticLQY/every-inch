import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Chip } from "@/components/block";
import { getCatalog } from "@/lib/content";
import { dateText } from "@/lib/arena";
import { PromptSlip } from "@/components/prompt-slip";
import { WaysBoard } from "@/components/ways-board";
import { PICKS } from "../../../content/picks";
import { ROUTES } from "../../../content/routes";
import { USD, WAYS, WAYS_SOURCE } from "../../../content/ways";
import { live } from "@/lib/live";

export const metadata: Metadata = { title: "学会和赚钱", description: "十三条用 AI 挣钱的路：卖什么、怎么收钱、别人晒过多少、难在哪、第一步做什么。再挑一条练手的路线。" };
/** 照着文章结尾的三个问题，拆一个已经赚到钱的人。 */
const DIG = `我想弄清楚一个人是怎么靠 AI 赚到第一笔钱的。下面是我从他早期帖子里抄来的原文，每段都带日期。

只根据原文回答。找不到就写“没说”，不要替他补。

1. 第一款东西是什么？从想到做出来，用了多久？
2. 第一批用户从哪来？引用他的原话。
3. 第一笔钱是谁付的，付了多少，为什么愿意付？
4. 哪些条件他有、我没有？（粉丝、手艺、本钱、时间）
5. 去掉这些条件，我这周能做的最小一步是什么？

每条后面注明来自哪一天的帖子。

我的情况：【会什么，每周有几小时，能拿出多少钱】
原文：
【粘贴】`;
export default async function RoutesPage() {
  await live();
  const catalog = await getCatalog();
  return <div className="container list-page">
    <header className="page-top"><h1>先学会，再拿它挣钱</h1><p className="page-lead">{WAYS.length} 条路，先看怎么收钱、难在哪，再挑一条试一周。</p></header>

    <section aria-label={`${WAYS.length} 条用 AI 挣钱的路`}><h2 className="sr-only">十三条路，怎么收钱</h2><WaysBoard />
      <div className="ways-warn"><p><b>看数之前先记住：赚到的人才会晒。</b>同一条路上没赚到的，这张图里一个都看不见。数字是本人自己说的，没人核实。</p><p className="quiet">名单和数字整理自{WAYS_SOURCE.author} {dateText(WAYS_SOURCE.date)}的文章<a href={WAYS_SOURCE.url} target="_blank" rel="noopener noreferrer">《{WAYS_SOURCE.title}》</a>，难处和第一步是我们写的。几个月的数按月平均，美元按 {USD} 元粗算。</p></div></section>

    <section className="part dig" aria-labelledby="dig-title"><header><h2 id="dig-title">别只看他赚多少，往前翻到第一笔</h2><p>挑一条路，选两三个人，把帖子翻到最早。只找三件事。</p></header>
      <div className="dig-body"><ol><li><h3>第一款东西怎么做的</h3><p>多半比你想的简陋。看他第一版少做了什么。</p></li><li><h3>第一批人从哪来</h3><p>是本来就有粉丝，还是一个个私信来的。这一条最容易被略过。</p></li><li><h3>第一笔钱谁付的</h3><p>付钱的人当时急着解决什么。找到这件事，比抄他的产品有用。</p></li></ol><PromptSlip text={DIG} label="拆解用的提示词" /></div></section>

    <section className="part" aria-labelledby="routes-title"><header><h2 id="routes-title">还没动过手，先练三次</h2><p>每一步都有现成的材料，做完就有一份能给人看的东西。</p></header><div className="routes">{ROUTES.map(route => <article className="route" id={route.id} key={route.id}>
      <h3>{route.title}</h3><p>{route.who}</p>
      <ol>{route.steps.flatMap(step => { const method = catalog.methods.find(item => item.id === step.methodId); return method ? [<li key={step.methodId}><Link href={`/methods/${method.slug}#steps`}><span>{step.when}</span><b>{method.title}</b><em>{step.get}</em></Link></li>] : []; })}</ol>
      <p>{route.stop}</p></article>)}</div></section>

    <section className="part" aria-labelledby="jobs-title"><header><h2 id="jobs-title">学会哪样，能接哪些活</h2><p>价钱是我们按工作量想的，不是收入数据，也不保证接得到单。</p></header>
      <div className="earn-list">{PICKS.map((pick, index) => <details key={pick.slug} data-scene={pick.slug} open={index === 0}><summary><Chip scene={pick.slug} size={30} /><h3>{pick.title}</h3><p>{pick.earn.offers.map(item => item.name).join("，")}</p><ChevronDown size={20} aria-hidden="true" /></summary><div className="earn-open"><p>{pick.earn.who}</p><ul className="offers">{pick.earn.offers.map(item => <li key={item.name}><h4>{item.name}</h4><p>{item.gives}</p><span>{item.price}</span></li>)}</ul><Link className="go" href={`/picks/${pick.slug}#earn`}>第一单怎么开始<span className="sr-only">：{pick.title}</span></Link></div></details>)}</div>
    </section>
    <div className="page-end"><p>想先练手？</p><Link className="go" href="/picks/deck#learn">从三道题开始</Link></div>
  </div>;
}
