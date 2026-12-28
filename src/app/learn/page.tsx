import Link from "next/link";
import { Glossary } from "@/components/glossary";
import { PageNav } from "@/components/page-nav";
import { notes } from "@/lib/notes";
import { hanzi } from "@/lib/words";
import { GLOSSARY, WORD_GROUPS } from "../../../content/glossary";
import "@/app/styles/models.css";
import "@/app/styles/learn.css";

export const metadata = { title: "看懂 AI", description: "贵的就更好吗，让它多想值不值，它为什么会编，国内慢多久。每一篇都从公开数据里算，能动手试。" };
export default function LearnPage() {
  const list = notes(), groups = [...new Set(list.map(item => item.group))];
  return <div className="container list-page">
    <header className="page-top" data-tone="lilac"><h1>看懂 AI</h1><p className="page-lead">挑的时候总会冒出来的几个问题。每一篇先给答案，再给数据，最后说怎么办。数据更新了，答案跟着变。</p></header>
    <PageNav items={[["notes", `${hanzi(list.length)}个问题`], ["words", "名词解释"]]} />
    <section className="part" id="notes" aria-label={`${hanzi(list.length)}个问题`}>{groups.map(group => <div key={group} className="note-group"><h2>{group}</h2><ul className="note-list">{list.filter(item => item.group === group).map(item => <li key={item.id}><Link href={`/learn/${item.id}`}><h3>{item.title}</h3><p>{item.answer}</p><span><b>{item.figure}</b>{item.unit}</span></Link></li>)}</ul></div>)}</section>
    <section className="part" id="words" aria-labelledby="words-title"><header><h2 id="words-title">名词解释</h2><p>先说是什么，再说碰到它该怎么办。每一项盲测考什么，在<Link className="text-inline" href="/method#tests">分数怎么来的</Link>。</p></header><Glossary words={GLOSSARY} groups={WORD_GROUPS} /></section>
  </div>;
}
