"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { askIn, type Ask } from "@/lib/ask";

/**
 * 页面上的选择，起点一律从地址里读。点开别的页再退回来，服务器给的还是第一次打开时的数据，地址栏才是你离开时的样子。
 * 自己改的，写进地址；地址被别处改了（后退、站内链接、换了件事），照着地址重新摆。
 * keys 是这块认的几个名字，别的块改自己的，不碰它。一个都不写，就只记在这一页里。
 */
export function useAsked<T>(keys: readonly string[], read: (ask: Ask) => T): [T, (next: T, href?: string) => void] {
  const shot = (query: URLSearchParams) => keys.map(key => query.getAll(key).join(",")).join("&");
  const params = useSearchParams(), seen = shot(params), [value, setValue] = useState(() => read(askIn(params))), mine = useRef<string | null>(null);
  const follow = useEffectEvent(() => {
    const query = new URLSearchParams(window.location.search), now = shot(query), old = mine.current; mine.current = now;
    if (old !== null && old !== now) setValue(read(askIn(query)));
  });
  useEffect(() => follow(), [seen]);
  return [value, (next, href) => { setValue(next); if (href === undefined) return; window.history.replaceState(null, "", href); mine.current = shot(new URLSearchParams(window.location.search)); }];
}
