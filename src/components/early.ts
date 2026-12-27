"use client";

import { useEffect, useEffectEvent, useRef } from "react";

/**
 * 手机慢的时候，字和图先出来，过一两秒才能响应。这段空当里访客可能已经换了选项、贴了材料，
 * 而 React 接手时不会补发那次改动：下拉框显示新选的，底下的结论还是旧的。
 * 接手后把这块看一遍，漏掉的补记上。
 */
export function useEarly<T extends HTMLElement>(catchUp: (area: T) => void) {
  const area = useRef<T>(null), run = useEffectEvent(catchUp);
  useEffect(() => { if (area.current) run(area.current); }, []);
  return area;
}
