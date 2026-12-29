"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { known, useAddress } from "./address";
import { settle } from "@/lib/early-text";
import { inSite, STATIC } from "@/lib/mode";
import { NAME } from "@/lib/site";
import { VIEW_KEYS, type Pack, type RawQuery, type ViewName } from "@/views/query";

type Draw = { draw: (raw: RawQuery) => ReactNode; title?: (raw: RawQuery) => string };
/** 拼页面的材料和做法，点到才取，取一次就留着。 */
let pack: Promise<Pack> | null = null;
const takePack = () => pack ??= fetch(inSite("/catalog.json")).then(answer => { if (!answer.ok) throw new Error(String(answer.status)); return answer.json() as Promise<Pack>; }).catch(error => { pack = null; throw error; });
const LOAD: Record<ViewName, (pack: Pack) => Promise<Draw>> = {
  versus: async ({ catalog }) => { const { VersusView, versusTitle } = await import("@/views/versus"); return { draw: raw => <VersusView raw={raw} catalog={catalog} />, title: raw => versusTitle(raw, catalog) }; },
  search: async ({ catalog }) => { const { SearchView, searchTitle } = await import("@/views/search"); return { draw: raw => <SearchView raw={raw} catalog={catalog} />, title: searchTitle }; },
  tools: async ({ catalog }) => { const { ToolsView } = await import("@/views/tools"); return { draw: raw => <ToolsView raw={raw} catalog={catalog} /> }; },
  methods: async ({ catalog }) => { const { MethodsView } = await import("@/views/methods"); return { draw: raw => <MethodsView raw={raw} catalog={catalog} /> }; },
  discover: async ({ catalog, freshness }) => { const { DiscoverView } = await import("@/views/discover"); return { draw: raw => <DiscoverView raw={raw} catalog={catalog} freshness={freshness} /> }; },
  evaluations: async ({ catalog, reports }) => { const { EvaluationsView } = await import("@/views/evaluations"); return { draw: raw => <EvaluationsView raw={raw} catalog={catalog} reports={reports} /> }; },
};
const kept = new Map<ViewName, Draw>();
const rawOf = (query: URLSearchParams): RawQuery => Object.fromEntries([...new Set(query.keys())].map(key => { const all = query.getAll(key); return [key, all.length > 1 ? all : all[0]]; }));

/** 静态版里，这一页是按“什么条件都没带”打包的。地址里带了条件，就在浏览器里照着重拼一份。带服务器时用不上，原样放行。 */
export function ByQuery({ view, children }: { view: ViewName; children: ReactNode }) { return STATIC ? <Redraw view={view}>{children}</Redraw> : children; }

function Redraw({ view, children }: { view: ViewName; children: ReactNode }) {
  const query = useAddress(), wanted = VIEW_KEYS[view].some(key => query.has(key)), [part, setPart] = useState<Draw | null>(() => kept.get(view) ?? null), [failed, setFailed] = useState(false), [turn, setTurn] = useState(0);
  // 换过一次条件以后，清空条件也由浏览器拼，免得两份来回换，选着的框失了焦点。
  const [used, setUsed] = useState(false); if (wanted && part && !used) setUsed(true);
  const raw = rawOf(query), title = part?.title?.(raw), live = Boolean(part && (wanted || used)), box = useRef<HTMLDivElement>(null), held = useRef<number>(-1);
  useEffect(() => {
    if (!wanted || part) return;
    let on = true;
    takePack().then(LOAD[view]).then(made => { kept.set(view, made); if (!on) return; held.current = [...box.current?.querySelectorAll("select,input,button,a") ?? []].indexOf(document.activeElement!); setFailed(false); setPart(made); }, () => { if (on) setFailed(true); });
    return () => { on = false; };
  }, [wanted, part, view, turn]);
  useLayoutEffect(() => { if (live && held.current >= 0) { [...box.current?.querySelectorAll<HTMLElement>("select,input,button,a") ?? []][held.current]?.focus({ preventScroll: true }); held.current = -1; } }, [live]);
  useEffect(() => { if (live || failed || (known(query) && !wanted)) settle(); }, [live, failed, query, wanted]);
  useEffect(() => { if (live && title) document.title = `${title} · ${NAME}`; }, [live, title]);
  // 人还在看的时候，先把材料取好，等点了搜索、换了条件就不用等。开着省流量的不取。
  useEffect(() => {
    if (kept.has(view) || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const id = setTimeout(() => { takePack().then(LOAD[view]).then(made => { if (!kept.has(view)) kept.set(view, made); }, () => {}); }, 300);
    return () => clearTimeout(id);
  }, [view]);
  useEffect(() => { const again = () => setTurn(now => now + 1); addEventListener("online", again); return () => removeEventListener("online", again); }, []);
  const wait = wanted && !part;
  return <div ref={box} aria-busy={wait || undefined} className={wait ? "by-query is-wait" : "by-query"}>
    {wait && failed && <p className="container notice error" role="status">没取到这一页的数据，多半是网断了一下。<button type="button" className="text-link" onClick={() => { setFailed(false); setTurn(turn + 1); }}>再取一次</button></p>}
    {live ? part!.draw(raw) : children}
  </div>;
}
