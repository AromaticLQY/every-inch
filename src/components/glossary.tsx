"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useEarly } from "@/components/early";
import type { Word } from "../../content/glossary";

/** 名词解释。边打边筛，别的叫法也搜得到。 */
export function Glossary({ words, groups }: { words: Word[]; groups: string[] }) {
  const [typed, setTyped] = useState(""), word = typed.trim().toLowerCase(), list = words.filter(item => !word || [item.name, ...(item.also ?? []), item.is].join(" ").toLowerCase().includes(word));
  const area = useEarly<HTMLDivElement>(box => { const field = box.querySelector("input"); if (field?.value) setTyped(field.value); });
  return <div className="glossary" ref={area}>
    <label className="lab-find"><Search size={16} aria-hidden="true" /><span className="sr-only">找一个词</span><input type="search" value={typed} onChange={event => setTyped(event.target.value)} placeholder="找一个词，比如 RAG" autoComplete="off" /></label>
    <p className="sr-only" role="status">{word ? `找到 ${list.length} 个` : ""}</p>
    {groups.map(group => { const mine = list.filter(item => item.group === group); return mine.length > 0 && <section key={group}><h3>{group}</h3><dl>{mine.map(item => <div key={item.id} id={item.id}><dt>{item.name}{item.also && <small>{item.also.slice(0, 3).join("、")}</small>}</dt><dd>{item.is}<span>{item.so}{item.note && <Link className="text-inline" href={`/learn/${item.note}`}>细看<span className="sr-only">：{item.name}</span></Link>}</span></dd></div>)}</dl></section>; })}
    {!list.length && <p className="quiet">没有这个词。换个说法试试。</p>}
  </div>;
}
