import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCatalog } from "@/lib/content";
import { SHEETS } from "@/lib/arena";
import { EVIDENCE_KIND, type PickEvidence } from "@/lib/picks";
import { monthOf, shortName } from "@/lib/evidence-label";
import { ArenaBoard } from "@/components/arena-board";
import { MethodRows } from "@/components/cards";
import { ChosenProvider } from "@/components/chosen";
import { Drills } from "@/components/drill";
import { FeelingCard } from "@/components/feeling-card";
import { Combo, KitCard } from "@/components/kit";
import { PageNav } from "@/components/page-nav";
import { Explorer } from "@/components/explorer";
import { PromptSlip } from "@/components/prompt-slip";
import { Relay } from "@/components/relay";
import { GradeTag } from "@/components/stage";
import { firstOf, toScene } from "@/lib/scenes";
import { KITS } from "../../../../content/kits";
import { PICKS } from "../../../../content/picks";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
const find = (slug: string) => PICKS.find(item => item.slug === slug);
const NAV: [string, string][] = [["choose", "用哪个"], ["blind", "看盲测"], ["use", "照着做"], ["learn", "学几招"], ["earn", "拿它接活"], ["evidence", "看出处"]];
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const pick = find((await params).slug);
  return pick ? { title: pick.ask, description: pick.lead } : { title: "没找到", robots: { index: false } };
}
export default async function PickPage({ params, searchParams }: Props) {
  const pick = find((await params).slug);
  if (!pick) notFound();
  const catalog = await getCatalog(), wanted = (await searchParams).for;
  const asked = pick.conditions.find(item => item.id === wanted)?.id, chosen = (pick.conditions.find(item => item.id === asked) ?? firstOf(pick)).pick;
  const source = (id: string) => pick.evidence.find(item => item.id === id) as PickEvidence;
  const Ref = ({ id }: { id: string }) => <a className="ref" href={`#evidence-${id}`}>{shortName(source(id).name)}，{monthOf(source(id).testedAt)}</a>;
  const next = pick.next.flatMap(id => catalog.methods.find(item => item.id === id) ?? []), tested = pick.evidence.filter(item => item.kind === "external").length;
  const kit = KITS[pick.slug], blind = SHEETS.filter(sheet => sheet.test.scenes.includes(pick.slug)).map(sheet => sheet.test.id), prompts = pick.steps.flatMap((step, index) => step.prompt ? [`【第 ${index + 1} 步：${step.title}】\n\n${step.prompt}`] : []);
  return <ChosenProvider key={asked ?? ""} first={chosen}><div className="container scene" data-scene={pick.slug}>
    <header className="scene-top"><h1>{pick.ask}</h1><p>{pick.lead}</p>
      <p className="scene-date">{Number(pick.checkedAt.slice(5, 7))} 月 {Number(pick.checkedAt.slice(8))} 日核对过。用到 {blind.length} 项真人盲测{tested > 0 && `、${tested} 份单篇测评`}。我们自己还没测。</p></header>
    <PageNav items={NAV} />

    <section id="choose" aria-label={pick.chooseTitle}>
      <Explorer scenes={[toScene(pick)]} asked={asked} />
      {pick.clashes && <div className="clashes"><h2>{pick.clashTitle}</h2>{pick.clashes.map(item => <article key={item.about}><h3>{item.about}</h3>{(["a", "b"] as const).map(side => <blockquote key={side} data-good={item.good === side}><p>{item[side].text}</p><Ref id={item[side].evidence} /></blockquote>)}<p>{item.advice}</p></article>)}</div>}
      {pick.proof && <div className="proof"><h2>{pick.proof.title}</h2><dl>{pick.proof.tiles.map(item => <div key={item.big}><dt>{item.big}</dt><dd><strong>{item.text}</strong><span>{item.detail}</span><Ref id={item.evidence} /></dd></div>)}</dl><p>{pick.proof.verdict}</p></div>}
    </section>

    <section id="blind" className="part" aria-labelledby="blind-title">
      <header><h2 id="blind-title">放到大样本盲测里看</h2><p>上面按你的情况选，多半靠单篇测评。这里看底子：几千上万人匿名挑出来的名次。</p></header>
      <ArenaBoard ids={blind} home={pick.slug !== "feeling"} />
    </section>

    <section id="use" className="part" aria-labelledby="use-title">
      <header><h2 id="use-title">{pick.maker ? "先做感觉卡，再一步步做出来" : "照着做一遍，哪步交给谁"}</h2><p>{pick.enough.text}</p></header>
      {pick.maker && <FeelingCard />}
      <KitCard kit={kit} />
      <Relay steps={pick.steps} />
      <h3 className="use-title">为什么这么搭</h3><p className="use-lead">一款很少样样都强。下面每一步要的本事不同，名字是按盲测当天的名次算出来的，分不出高下的都列着。</p>
      <Combo roles={kit.roles} />
      <div className="rescues"><h3>哪里会做砸，怎么救</h3><dl>{pick.rescues.map(item => <div key={item.problem}><dt>{item.problem}</dt><dd>{item.fix}</dd></div>)}</dl></div>
      {prompts.length > 1 && <><h3 className="use-title">整套提示词，一次拿走</h3><p className="use-lead">方括号里换成你自己的。一步一步发，别一口气全贴进去。</p><PromptSlip text={prompts.join("\n\n\n")} label="整套提示词" /></>}
    </section>

    <section id="learn" className="part" aria-labelledby="learn-title">
      <header><h2 id="learn-title">这几招，换哪个 AI 都管用</h2></header>
      <div className="ideas">{pick.ideas.map(item => <article key={item.title}><h3>{item.title}</h3><p>{item.text}</p>{item.bad && item.good && <div className="swap"><p><span className="sr-only">别这样：</span><del>{item.bad}</del></p><p><span className="sr-only">改成：</span><ins>{item.good}</ins></p></div>}{item.evidence.length > 0 && <p className="source-line">{item.evidence.map(id => <Ref key={id} id={id} />)}</p>}</article>)}</div>
      <Drills items={pick.drills} />
    </section>

    <section id="earn" className="part" aria-labelledby="earn-title">
      <header><h2 id="earn-title">{pick.earn.title}</h2><p>{pick.earn.who}</p></header>
      <ul className="offers">{pick.earn.offers.map(item => <li key={item.name}><h3>{item.name}</h3><p>{item.gives}</p><span>{item.price}</span></li>)}</ul>
      <div className="earn-how"><div><h3>第一单怎么开始</h3><ol>{pick.earn.first.map(item => <li key={item}>{item}</li>)}</ol></div><div><h3>这些别答应，也别做</h3><ul>{pick.earn.never.map(item => <li key={item.text}>{item.text}{item.evidence && <Ref id={item.evidence} />}</li>)}</ul></div></div>
      <p className="quiet">这是做法上的建议。我们没有收入数据，也不保证你能接到单。</p>
    </section>

    <section id="evidence" className="part" aria-labelledby="evidence-title">
      <header><h2 id="evidence-title">这些话是谁说的</h2><p>每一份都写了要打折听的地方。</p></header>
      <ol className="bibliography">{pick.evidence.map(item => <li key={item.id} id={`evidence-${item.id}`}><p className="bib-kind">{item.grade ? <GradeTag grade={item.grade} /> : EVIDENCE_KIND[item.kind]}<br />{item.testedAt ?? "没写日期"}</p><div><h3><a href={item.url} target="_blank" rel="noopener noreferrer">{item.name}</a></h3><p>{item.how}。</p><p>打个折听：{item.limit}。</p></div></li>)}</ol>
    </section>

    <section className="part" aria-labelledby="next-title"><header><h2 id="next-title">顺手能做的</h2><Link className="go" href="/methods">全部方法</Link></header><MethodRows methods={next} catalog={catalog} /></section>
  </div></ChosenProvider>;
}
