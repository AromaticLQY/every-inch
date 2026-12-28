"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";

/** 名次一变，行自己走到新位置，看得见谁超过了谁。只动位移，表的结构不变。 */
export function useFlip(area: RefObject<HTMLElement | null>, turn: string) {
  const past = useRef(new Map<string, number>());
  useLayoutEffect(() => {
    const rows = [...(area.current?.querySelectorAll<HTMLElement>("[data-flip]") ?? [])], first = past.current, next = new Map<string, number>(), quiet = matchMedia("(prefers-reduced-motion:reduce)").matches;
    for (const row of rows) next.set(row.dataset.flip!, row.offsetTop);
    if (first.size && !quiet) for (const row of rows) {
      const from = first.get(row.dataset.flip!), to = next.get(row.dataset.flip!)!;
      if (from === undefined) row.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: "ease-out" });
      else if (from !== to) row.animate([{ transform: `translateY(${from - to}px)` }, { transform: "none" }], { duration: 620, easing: "cubic-bezier(.2,.9,.25,1)" });
    }
    past.current = next;
  }, [area, turn]);
}
