import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { bodyOf } from "@/components/note-body";
import { Term, wordsOf } from "@/components/term";
import { dateText, FETCHED } from "@/lib/arena";
import { META } from "@/lib/models";
import { notes } from "@/lib/notes";
import { hanzi } from "@/lib/words";
import "@/app/styles/models.css";
import "@/app/styles/choose.css";
import "@/app/styles/learn.css";
import { inSite } from "@/lib/mode";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => notes().map(item => ({ slug: item.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const slug = (await params).slug, note = notes().find(item => item.id === slug); return note ? { title: note.title, description: note.answer } : {}; }
export default async function NotePage({ params }: Props) {
  const slug = (await params).slug, all = notes(), index = all.findIndex(item => item.id === slug), note = all[index]; if (!note) notFound();
  const body = bodyOf(note.id), words = wordsOf(note.id), next = [1, 2, 3].map(step => all[(index + step) % all.length]);
  return <article className="container list-page note">
    <header className="page-top"><nav className="crumbs" aria-label="现在在哪"><Link href="/learn">看懂 AI</Link><span aria-current="page">{note.group}</span></nav><h1>{note.title}</h1><p className="page-lead">{note.answer}</p></header>
    {words.length > 0 && <p className="note-words"><span>这篇用到的词</span>{words.map(item => <Term key={item.id} id={item.id} />)}</p>}
    <section className="lab-panel" aria-labelledby="picture-title"><header><h2 id="picture-title">{body.picture}</h2>{body.hint}</header>{body.chart}</section>
    {body.extra && <div className="note-extra">{body.extra}</div>}
    <section className="part" aria-labelledby="do-title"><header><h2 id="do-title">所以怎么办</h2></header><dl className="note-do">{body.doing.map(([when, what]) => <div key={when}><dt>{when}</dt><dd>{what}</dd></div>)}</dl></section>
    <section className="part" aria-labelledby="not-title"><header><h2 id="not-title">要打的折扣</h2></header><ul className="note-limits">{body.limits.map((item, at) => <li key={at}>{item}</li>)}</ul>
      <p className="quiet">{body.from.some(([, href]) => href.includes("lmarena")) && FETCHED !== META.fetchedAt ? `考试和价钱 ${dateText(META.fetchedAt)}取，盲测 ${dateText(FETCHED)}取。` : `数据 ${dateText(META.fetchedAt)}取。`}来自{body.from.map(([label, href], at) => <span key={href}>{at > 0 && "；"}<a className="text-inline" href={inSite(href)} target="_blank" rel="noopener noreferrer">{label}</a></span>)}。</p></section>
    <nav className="part" aria-labelledby="next-title"><header><h2 id="next-title">接着看</h2><Link className="go" href="/learn">{hanzi(notes().length)}个问题都在这</Link></header><ul className="note-list">{next.map(item => <li key={item.id}><Link href={`/learn/${item.id}`}><h3>{item.title}</h3><p>{item.answer}</p><span><b>{item.figure}</b>{item.unit}</span></Link></li>)}</ul></nav>
  </article>;
}
