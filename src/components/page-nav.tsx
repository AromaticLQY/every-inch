"use client";

import { useEffect, useRef, useState } from "react";
import { ToolMark } from "./tool-mark";

/** 长页面里的目录：读到哪，哪一项就亮着。who 是正在比的几家，名字那几块滚过去了，就替它们站在这里。 */
export function PageNav({ items, who }: { items: [id: string, label: string][]; who?: string[] }) {
  const [here, setHere] = useState(items[0][0]), [past, setPast] = useState(false);
  useEffect(() => {
    let frame = 0;
    const find = () => {
      frame = 0;
      const line = innerHeight * .35, passed = items.filter(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < line);
      setHere((passed.at(-1) ?? items[0])[0]); setPast((document.getElementById("who")?.getBoundingClientRect().bottom ?? Infinity) < 60);
    };
    const queue = () => { frame ||= requestAnimationFrame(find); };
    queue(); addEventListener("scroll", queue, { passive: true });
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll", queue); };
  }, [items]);
  // 窄屏上这一条要横着滑：读到哪一项，它自己滑到眼前。只动这一条，不动页面。
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = bar.current, on = row?.querySelector<HTMLElement>("[aria-current]"), names = row?.querySelector<HTMLElement>("[data-on]")?.offsetWidth ?? 0;
    if (row && on && row.scrollWidth > row.clientWidth) row.scrollTo({ left: on.offsetLeft - names - (row.clientWidth - names - on.offsetWidth) / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }, [here, past]);
  return <nav className="page-nav" aria-label="这一页"><div ref={bar}>{who && <ul className="page-who" aria-hidden="true" data-on={past || undefined}>{who.map(name => <li key={name}><ToolMark name={name} size={26} /><b>{name}</b></li>)}</ul>}{items.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={here === id ? "location" : undefined}>{label}</a>)}</div></nav>;
}
