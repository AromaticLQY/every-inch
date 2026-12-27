"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** 一个词旁边的小解释。收起时不放进页面，免得读屏把它念进标题里。鼠标停上去就出来，点一下钉住；再点、按 Esc、点别处都收起。手机上点一下。 */
export function Hint({ label, title, lines, more }: { label: ReactNode; title: string; lines: ReactNode[]; more?: ReactNode }) {
  const [hover, setHover] = useState(false), [pinned, setPinned] = useState(false), [shift, setShift] = useState(0), open = hover || pinned, box = useRef<HTMLSpanElement>(null), pop = useRef<HTMLSpanElement>(null), id = useId();
  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => { if (event instanceof KeyboardEvent ? event.key === "Escape" : !box.current?.contains(event.target as Node)) { setPinned(false); setHover(false); } };
    document.addEventListener("keydown", close); document.addEventListener("pointerdown", close);
    return () => { document.removeEventListener("keydown", close); document.removeEventListener("pointerdown", close); };
  }, [open]);
  // 靠右边的词，框往左挪，别伸出屏幕。
  useLayoutEffect(() => { if (!open || !pop.current || !box.current) return; const left = box.current.getBoundingClientRect().left, width = pop.current.offsetWidth; setShift(Math.min(0, window.innerWidth - 12 - (left + width))); }, [open]);
  return <span className="hint" ref={box} onPointerEnter={event => { if (event.pointerType === "mouse") setHover(true); }} onPointerLeave={event => { if (event.pointerType === "mouse") setHover(false); }}>
    <button type="button" className="hint-word" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setPinned(!pinned)}>{label}</button>
    {open && <span id={id} ref={pop} className="hint-pop" role="note" style={{ marginLeft: shift }}><b>{title}</b>{lines.map((line, at) => <span key={at}>{line}</span>)}{more && <span className="hint-more">{more}</span>}</span>}
  </span>;
}
