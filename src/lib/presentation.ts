import type { Verification } from "./domain";
/** Request-time presentation, with an injectable clock for maintenance checks. */
export function isStaleRecord(value:Verification,testedAt?:string|null,referenceTime=Date.now()):boolean{return value==="stale"||Boolean(testedAt&&Number.isFinite(Date.parse(testedAt))&&referenceTime-Date.parse(testedAt)>90*86400000);}
