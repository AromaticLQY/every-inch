/** The only return target carried by a method link is the filtered methods list. */
const keys = ["task", "scenario", "difficulty", "maxMinutes", "budget", "language", "privacy", "verification", "input", "output", "q"] as const;
const choices:Record<string,readonly string[]> = {
  difficulty:["beginner","intermediate"], budget:["free","paid","unknown"],
  language:["zh-CN","en"], privacy:["public-only","local","unknown"],
  verification:["unverified","vendor_claim","tested","stale"],
};
export function normalizeMethodQuery(raw:Record<string,string|string[]|undefined>):Record<string,string> {
  const clean:Record<string,string> = {};
  for(const key of keys) {
    const entry=raw[key]; const value=(Array.isArray(entry)?entry[0]:entry)?.trim();
    if(!value) continue;
    if(choices[key] && !choices[key].includes(value)) continue;
    if((key==="task"||key==="scenario") && !/^[a-z0-9][a-z0-9-]{0,99}$/i.test(value)) continue;
    if(key==="maxMinutes") {const minutes=Number(value);if(!Number.isFinite(minutes)||minutes<=0||minutes>240)continue;clean[key]=String(minutes);continue;}
    clean[key]=value.slice(0,200);
  }
  return clean;
}
export function methodsPath(query:Record<string,string|string[]|undefined>):string {
  const params=new URLSearchParams(normalizeMethodQuery(query));
  return "/methods"+(params.size?"?"+params.toString():"");
}
export function safeMethodReturn(value?:string|string[]):string {
  if(typeof value!=="string"||!value||value.includes("\\")||value.startsWith("//")||!value.startsWith("/"))return "/methods";
  try {const url=new URL(value,"https://every-inch.invalid");if(url.origin!=="https://every-inch.invalid"||url.pathname!=="/methods")return "/methods";return methodsPath(Object.fromEntries(url.searchParams));}
  catch{return "/methods";}
}
export function methodDetailPath(slug:string,returnTo?:string):string {
  const path=`/methods/${encodeURIComponent(slug)}`;const target=safeMethodReturn(returnTo);
  return target==="/methods"?path:`${path}?from=${encodeURIComponent(target)}`;
}

const methodAliases: Record<string, string> = {
  "method-material-inbox": "bookmark-kit",
  "method-meeting-handoff": "meeting-actions",
  "method-report-decision-brief": "data-brief",
  "method-project-questions": "interview-proposal",
};

/** An old saved link must retain its frozen version and bounded list context. */
export function legacyMethodRedirect(
  slug: string,
  query: { version?: string; from?: string },
): string | null {
  const canonical = methodAliases[slug];
  if (!canonical) return null;
  const path = new URL(methodDetailPath(canonical, query.from), "https://every-inch.invalid");
  if (query.version !== undefined) {
    // Preserve invalid versions too: the canonical route will reject them rather
    // than silently upgrading the user's old record to today's method.
    path.searchParams.set("version", query.version.slice(0, 100));
  }
  return path.pathname + path.search;
}
