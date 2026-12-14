import type { Metadata } from "next";
import Link from "next/link";
import { getCatalog } from "@/lib/content";
import { PICKS } from "../../../content/picks";
import { ROUTES } from "../../../content/routes";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "学会和赚钱", description: "第一次用 AI 干活、想接一单小活、做产品带团队：各走三步。再看每样本事能接什么活。" };
export default async function RoutesPage() {
  const catalog = await getCatalog();
  return <div className="container list-page">
    <header className="page-top"><h1>先学会，再拿它挣钱</h1><p className="page-lead">挑最像你的一条，从第一步做起。每一步都有现成的材料可以练。</p></header>
    <section className="part" aria-label="三条路线"><div className="routes">{ROUTES.map(route => <article className="route" id={route.id} key={route.id}>
      <h2>{route.title}</h2><p>{route.who}</p>
      <ol>{route.steps.flatMap(step => { const method = catalog.methods.find(item => item.id === step.methodId); return method ? [<li key={step.methodId}><Link href={`/methods/${method.slug}#steps`}><span>{step.when}</span><b>{method.title}</b><em>{step.get}</em></Link></li>] : []; })}</ol>
      <p>{route.stop}</p></article>)}</div></section>
    <section className="part" aria-labelledby="jobs-title"><header><h2 id="jobs-title">学会哪样，能接哪些活</h2><p>这是我们想的做法，不是收入数据，也不保证接得到单。</p></header>
      <div className="earn-list">{PICKS.map(pick => <section key={pick.slug} id={`earn-${pick.slug}`} data-scene={pick.slug}><header className="earn-head"><i className="scene-dot" aria-hidden="true" /><h3>{pick.title}</h3><Link className="go" href={`/picks/${pick.slug}#earn`}>第一单怎么开始</Link></header><p>{pick.earn.who}</p><ul className="offers">{pick.earn.offers.map(item => <li key={item.name}><h4>{item.name}</h4><p>{item.gives}</p><span>{item.price}</span></li>)}</ul></section>)}</div>
    </section>
    <div className="page-end"><p>想先练手？</p><Link className="go" href="/picks/deck#learn">从三道题开始</Link></div>
  </div>;
}
