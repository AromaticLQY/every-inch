"use client";

import { useEffect } from "react";

/** 点了站内链接，过一小会儿还没到，就从左边拉出一截尺子。到了马上收走。
 *  不用占位页：占位页会让第一次来的人先看到一闪而过的“正在打开”和页脚。 */
export function Going() {
  useEffect(() => {
    const root = document.documentElement; let timer = 0, from = "";
    const stop = () => { clearInterval(timer); timer = 0; delete root.dataset.going; };
    const click = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>("a[href]");
      if (!link || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.target || link.hasAttribute("download") || link.origin !== location.origin || link.pathname.includes(".")) return;
      if (link.pathname + link.search === location.pathname + location.search) return;
      stop(); from = location.href; const began = performance.now();
      timer = window.setInterval(() => { const waited = performance.now() - began; if (location.href !== from || waited > 12000) stop(); else if (waited > 160) root.dataset.going = ""; }, 60);
    };
    addEventListener("click", click, true); addEventListener("pageshow", stop);
    return () => { removeEventListener("click", click, true); removeEventListener("pageshow", stop); stop(); };
  }, []);
  return null;
}
