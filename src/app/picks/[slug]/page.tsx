import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { notFound } from "next/navigation";
import { shareCard } from "@/lib/site";
import { getCatalog } from "@/lib/content";
import { dateText, sheetOf } from "@/lib/arena";
import { withBlind } from "@/lib/blind";
import { sheetsFor } from "@/lib/cross-check";
import { EVIDENCE_KIND, type PickEvidence } from "@/lib/picks";
import { monthOf, shortName } from "@/lib/evidence-label";
import { ArenaBoard } from "@/components/arena-board";
import { LINKS } from "@/lib/all-boards";
import { MethodRows } from "@/components/cards";
import { ChosenProvider } from "@/components/chosen";
import { Drills } from "@/components/drill";
import { FeelingCard } from "@/components/feeling-card";
import { Combo, KitCard } from "@/components/kit";
import { PageNav } from "@/components/page-nav";
import { Explorer } from "@/components/explorer";
import { PromptSlip } from "@/components/prompt-slip";
import { Relay } from "@/components/relay";
import { criticFor } from "@/lib/critic";
import { RightsShelf } from "@/components/rights-shelf";
import { SteadyPart } from "@/components/steady-board";
import { termsOf } from "@/lib/shelf";
import { steadyFor } from "@/lib/steady";
import { LEAD } from "@/lib/things";
import { GradeTag } from "@/components/stage";
import { ToolMark } from "@/components/tool-mark";
import { LEVEL_NAME, ossFor } from "@/lib/oss";
import { sortByRights } from "@/lib/rights";
import { askOf } from "@/lib/ask";
import { opening } from "@/lib/boards";
import { toScene } from "@/lib/scenes";
import { KITS } from "../../../../content/kits";
import { PICKS } from "../../../../content/picks";
import "@/app/styles/oss.css";
import "@/app/styles/shelf.css";
import { queryOf } from "@/lib/mode";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
const find = (slug: string) => PICKS.find(item => item.slug === slug);
/** 大数字有几个字宽：汉字和全角引号算一个，数字和西文算半个多点。字号按它缩，长的不折行。 */
const wideOf = (text: string) => [...text].reduce((sum, char) => sum + (char === "%" || char.codePointAt(0)! > 0x2000 && !"–−→".includes(char) ? 1 : char === " " ? .25 : .6), 0);
const NAV: [string, string][] = [["choose", "用哪个"], ["shelf", "比条款"], ["blind", "看盲测"], ["steady", "稳不稳"], ["use", "照着做"], ["learn", "学几招"], ["earn", "拿它接活"], ["evidence", "看出处"]];
export const generateStaticParams = () => PICKS.map(item => ({ slug: item.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const pick = find((await params).slug);
  return pick ? { title: pick.ask, description: pick.lead, openGraph: shareCard(pick.slug) } : { title: "没找到", robots: { index: false } };
}
export default async function PickPage({ params, searchParams }: Props) {
  const raw = find((await params).slug);
  if (!raw) notFound();
  const pick = withBlind(raw), sheets = sheetsFor(raw.slug), counted = raw.conditions.some(item => item.blind);
  const catalog = await getCatalog(), scene = toScene(raw, catalog.products), start = opening(scene, askOf(await queryOf(searchParams)));
  const chosen = pick.conditions.find(item => item.id === start.condition)?.pick ?? null;
  const source = (id: string) => pick.evidence.find(item => item.id === id) as PickEvidence;
  const Ref = ({ id }: { id: string }) => <a className="ref" href={`#evidence-${id}`}>{shortName(source(id).name)}，{monthOf(source(id).testedAt)}</a>;
  const next = pick.next.flatMap(id => catalog.methods.find(item => item.id === id) ?? []), tested = raw.evidence.filter(item => item.kind === "external").length;
  const rights = sortByRights([...pick.conditions.map(item => item.pick), ...(raw.shelf?.rows.map(item => item.name) ?? [])], catalog.products), shelf = termsOf(raw, catalog.products);
  const steady = steadyFor(pick.slug, LEAD[pick.slug].test), kit = KITS[pick.slug], own = ossFor(pick.slug), blind = sheets.map(sheet => sheet.test.id), prompts = pick.steps.flatMap((step, index) => step.prompt ? [`【第 ${index + 1} 步：${step.title}】\n\n${step.prompt}`] : []);
  return <ChosenProvider first={chosen}><div className="container scene" data-scene={pick.slug}>
    <header className="scene-top"><ViewTransition name={`thing-${pick.slug}`} share="fly" default="none"><h1 style={{ "--long": Math.max(...pick.ask.split(/(?<=，)/).map(wideOf)) } as React.CSSProperties}>{pick.ask}</h1></ViewTransition><p>{pick.lead}</p>
      <p className="scene-date">{dateText(pick.checkedAt)}核对过。用到 {blind.length} 项真人盲测{tested > 0 && `、${tested} 份单篇测评`}。我们自己还没测。</p></header>
    <PageNav items={NAV.filter(([id]) => (id !== "steady" || steady.length > 0) && (id !== "shelf" || shelf))} />

    <section id="choose" aria-label={pick.chooseTitle}>
      <h2 className="sr-only">用哪个</h2><Explorer scene={scene} />
      {pick.clashes && <div className="clashes"><h2>{pick.clashTitle}</h2>{pick.clashes.map(item => <article key={item.about}><h3>{item.about}</h3>{(["a", "b"] as const).map(side => <blockquote key={side} data-good={item.good === side}><p>{item[side].text}</p><Ref id={item[side].evidence} /></blockquote>)}<p>{item.advice}</p></article>)}</div>}
      {pick.proof && <div className="proof"><h2>{pick.proof.title}</h2><dl>{pick.proof.tiles.map(item => <div key={item.big}><dt style={{ "--wide": wideOf(item.big) } as React.CSSProperties}>{item.big}</dt><dd><strong>{item.text}</strong><span>{item.detail}</span><Ref id={item.evidence} /></dd></div>)}</dl><p>{pick.proof.verdict}</p></div>}
    </section>

    {shelf && raw.shelf && <section id="shelf" className="part" aria-labelledby="shelf-title">
      <header><h2 id="shelf-title">{raw.shelf.title}</h2><p>{raw.shelf.lead}</p></header>
      <RightsShelf lines={shelf.lines} />
      <p className="shelf-note">{raw.shelf.missing}价目和协议是 {dateText(shelf.from)}到 {dateText(shelf.to)}看的，会改。点工具的名字，能看到原文出处。</p>
    </section>}

    <section id="blind" className="part" aria-labelledby="blind-title">
      <header><h2 id="blind-title">放到大样本盲测里看</h2><p>{counted ? "上面标着“大样本盲测”的几条，名次就出自这里。换一项看，领先的可能就换人了。" : "上面按你的情况选，多半靠单篇测评。这里看底子：几千上万人匿名挑出来的名次。"}</p></header>
      <ArenaBoard links={LINKS} ids={blind} extras={sheets.filter(sheet => !sheetOf(sheet.test.id))} home={pick.slug !== "feeling"} />
    </section>

    {steady.length > 0 && <SteadyPart items={steady} />}

    <section id="use" className="part" aria-labelledby="use-title">
      <header><h2 id="use-title">{pick.maker ? "先做感觉卡，再一步步做出来" : "照着做一遍，哪步交给谁"}</h2><p>{pick.enough.text}</p></header>
      {pick.maker && <FeelingCard />}
      <KitCard kit={kit} />
      <Relay steps={pick.steps} critics={Object.fromEntries([null, ...pick.conditions.map(item => item.pick)].flatMap(name => { const one = criticFor(pick.slug, name, catalog.products); return one ? [[name ?? "", one.name]] : []; }))} />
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
      {rights.length > 0 && <div className="rights-sort"><h3>交给客户之前，先看协议</h3><p>上面提到的工具，生成的内容能不能拿去卖，各家写得不一样。协议会改，接单前再点进去看一眼。</p><dl>{rights.map(group => <div key={group.label} data-ok={group.ok || undefined}><dt>{group.label}</dt><dd>{group.items.map(item => <Link key={item.name} href={item.href}><ToolMark name={item.name} size={22} />{item.name}</Link>)}</dd></div>)}</dl></div>}
      <p className="quiet">这是做法上的建议。我们没有收入数据，也不保证你能接到单。</p>
    </section>

    <section id="evidence" className="part" aria-labelledby="evidence-title">
      <header><h2 id="evidence-title">这些话是谁说的</h2><p>每一份都写了要打折听的地方。</p></header>
      <ol className="bibliography">{pick.evidence.map(item => <li key={item.id} id={`evidence-${item.id}`}><p className="bib-kind">{item.grade ? <GradeTag grade={item.grade} /> : EVIDENCE_KIND[item.kind]}<br />{item.testedAt ?? "没写日期"}</p><div><h3><a href={item.url} target="_blank" rel="noopener noreferrer">{item.name}</a></h3><p>{item.how}。</p><p>打个折听：{item.limit}。</p></div></li>)}</ol>
    </section>

    {own.length > 0 && <section className="part" aria-labelledby="own-title"><header><h2 id="own-title">想装在自己电脑上</h2><Link className="go" href="/open-source">全部开源工具</Link><p>软件不要钱。要不要显卡、材料会不会传出去，点进去都写着。</p></header><ul className="oss-short">{own.map(item => <li key={item.id}><Link href={`/open-source#${item.id}`}><ToolMark name={item.name} size={32} /><b>{item.name}</b><span>{item.does}</span><small>{LEVEL_NAME[item.level]}</small></Link></li>)}</ul></section>}

    <section className="part" aria-labelledby="next-title"><header><h2 id="next-title">顺手能做的</h2><Link className="go" href="/methods">全部方法</Link></header><MethodRows methods={next} catalog={catalog} /></section>
  </div></ChosenProvider>;
}
