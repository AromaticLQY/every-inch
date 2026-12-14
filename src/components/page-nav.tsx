"use client";

import { useEffect, useState } from "react";

/** 长页面里的目录：读到哪，哪一项就亮着。 */
export function PageNav({ items }: { items: [id: string, label: string][] }) {
  const [here, setHere] = useState(items[0][0]);
  useEffect(() => {
    let frame = 0;
    const find = () => {
      frame = 0;
      const line = innerHeight * .35, passed = items.filter(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < line);
      setHere((passed.at(-1) ?? items[0])[0]);
    };
    const queue = () => { frame ||= requestAnimationFrame(find); };
    queue(); addEventListener("scroll", queue, { passive: true });
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll", queue); };
  }, [items]);
  return <nav className="page-nav" aria-label="这一页"><div>{items.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={here === id ? "location" : undefined}>{label}</a>)}</div></nav>;
}
