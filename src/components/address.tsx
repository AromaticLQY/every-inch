"use client";

import { useSearchParams } from "next/navigation";
import { createContext, startTransition, Suspense, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { settle } from "@/lib/early-text";
import { STATIC } from "@/lib/mode";

const NONE = new URLSearchParams(), Context = createContext(NONE);
/** 盯着地址里问号后面那段。单独放一个小部件，是因为它在打包时没法拼，只能空着，别的内容照常拼好。 */
function Watch({ onChange }: { onChange: (query: URLSearchParams) => void }) {
  const query = useSearchParams(), text = query.toString(), first = useRef(true);
  // 刚打开时要赶在画出来之前换好；后来是人点的，就慢慢过渡。
  useLayoutEffect(() => { const next = new URLSearchParams(text); if (first.current) { first.current = false; onChange(next); } else startTransition(() => onChange(next)); }, [text, onChange]);
  return null;
}
/** 只有静态版要套这一层。 */
export function AddressProvider({ children }: { children: ReactNode }) {
  const [query, setQuery] = useState(NONE);
  return <Context value={query}><Suspense fallback={null}><Watch onChange={setQuery} /></Suspense>{children}</Context>;
}
/** 打包时和刚接手的那一下，还不知道地址里有什么。 */
export const known = (query: URLSearchParams) => query !== NONE;
/** 读地址的部件拿到真的地址、照着摆好以后，才把这一页亮出来。要另外取数的，由 ByQuery 说了算。 */
function useWatched() {
  const query = useContext(Context);
  useEffect(() => { if (known(query) && !document.querySelector(".by-query")) settle(); }, [query]);
  return query;
}
/** 地址里带的条件。静态版打包时一律当没有，页面接手后马上换成真的。 */
export const useAddress: () => URLSearchParams = STATIC ? useWatched : useSearchParams;
