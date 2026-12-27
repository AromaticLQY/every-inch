import { createHash } from "node:crypto";
import { z } from "zod";
import type { Catalog } from "./domain.ts";

const text = z.string().trim().min(1);
const url = z.string().url().refine(value => { const u = new URL(value); return u.protocol === "https:" && !u.username && !u.password; }, "Only public HTTPS reference URLs are allowed");
const verification = z.enum(["unverified", "vendor_claim", "tested", "stale"]);
const strings = z.array(text);
const claim = z.object({text, sourceIds:strings, verification, note:z.string().optional()});
const source = z.object({id:text,name:text,type:text,tier:z.union([z.literal(0),z.literal(1),z.literal(2),z.literal(3),z.literal(4)]),url,language:text,region:text,ingest:z.enum(["manual","rss","api","repo"]),cadence:text,licenseNote:text,licenseStatus:text,trustBasis:text,refreshPolicy:text,health:text,checkedAt:z.string().nullable(),active:z.boolean(),allowHosts:strings.min(1)});
const scenario = z.object({id:text,slug:text,title:text,summary:text,accent:text});
const task = z.object({id:text,slug:text,scenarioId:text,title:text,summary:text,input:text,output:text,audience:text,difficulty:z.enum(["beginner","intermediate"]),minutes:z.number().int().positive(),aliases:strings});
const product = z.object({id:text,slug:text,name:text,summary:text,url,category:text,languages:strings.min(1),region:text,access:strings.min(1),pricing:text,pricingSourceId:text,pricingCheckedAt:z.string().nullable(),privacy:text,commercial:z.enum(["yes","yours","paid","no","unclear","unread"]).optional(),regionSourceId:text.optional(),rights:text.optional(),policySourceIds:strings.optional(),setup:text,exportFormats:strings,modelRelation:z.enum(["confirmed","claimed","unknown"]),claims:z.array(claim).min(1),taskIds:strings});
const step = z.object({id:text,title:text,actor:text,productId:z.string().nullable(),input:text,action:text,output:text,check:text,recovery:text,sourceIds:strings,verification});
const method = z.object({id:text,slug:text,version:z.number().int().positive(),taskId:text,title:text,summary:text,fit:text,notFit:text,prerequisites:strings.min(1),productIds:strings.min(1),input:text,output:text,why:text,steps:z.array(step).min(3).max(8),prompt:text.min(30),sample:z.object({input:text,output:text,label:text}),checks:strings.min(1),stuck:z.array(z.object({problem:text,solution:text})).min(1),alternatives:z.array(z.object({productId:text,difference:text})),sourceIds:strings,claims:z.array(claim).min(1),testedAt:z.string().nullable(),updatedAt:text,verification,budget:z.enum(["free","paid","unknown"]),language:text,privacy:z.enum(["public-only","local","unknown"])});
const suite = z.object({id:text,slug:text,version:z.number().int().positive(),taskId:text,title:text,summary:text,audience:text,constraints:strings.min(1),gates:z.array(z.object({id:text,title:text,rule:text})).min(1),dimensions:z.array(z.object({id:text,title:text,weight:z.number().positive().max(100),anchor:text})).min(1),cases:z.array(z.object({id:text,title:text,input:text,expected:text,license:text})).min(1),candidates:z.array(z.object({id:text,productId:text,label:text,entry:z.enum(["api","browser","manual"]),plan:text,version:text,region:text,settings:text})).min(2).max(4),maxAttempts:z.number().int().positive(),maxMinutes:z.number().positive(),maxCost:z.number().nonnegative(),currency:text,repetitions:z.number().int().positive(),allowedHumanWork:text,baseline:text,expectedFormat:text,frozenAt:text,prompt:text});
const update = z.object({sourceItemId:text.optional(),sourceRevisionId:text.optional(),relatedSources:z.array(z.object({sourceId:text,sourceUrl:url,relation:z.enum(['duplicate','reprint','update']),note:text})).optional(),id:text,slug:text,title:text,summary:text,sourceId:text,sourceUrl:url,publishedAt:text,updatedAt:text,taskIds:strings.min(1),productIds:strings,changes:text,steps:strings.min(1),limitations:strings.min(1),verification,status:z.enum(["published","draft"])});
const skill = z.object({id:text,slug:text,title:text,kind:z.enum(["guide","prompt","script","integration"]),input:text,output:text,permissions:strings.min(1),dependencies:strings.min(1),risk:text,recovery:text,verification,sourceIds:strings});
export const catalogSchema = z.object({scenarios:z.array(scenario).min(4),tasks:z.array(task).min(8),products:z.array(product).min(12),methods:z.array(method).min(4),sources:z.array(source).min(15),suites:z.array(suite).min(8),updates:z.array(update),skills:z.array(skill)});

export function validateCatalog(input: unknown): Catalog {
  const catalog = catalogSchema.parse(input) as Catalog;
  const errors: string[] = [];
  function unique(entries:{id:string}[], name:string) { const ids = entries.map(x=>x.id); if(new Set(ids).size !== ids.length) errors.push(`${name}: duplicate ID`); }
  for(const [name,entries] of Object.entries(catalog)) unique(entries, name);
  const sourceIds = new Set(catalog.sources.map(s=>s.id)), taskIds = new Set(catalog.tasks.map(s=>s.id)), productIds = new Set(catalog.products.map(s=>s.id)), scenarioIds = new Set(catalog.scenarios.map(s=>s.id));
  function references(ids:string[], allowed:Set<string>, label:string) { for(const id of ids) if(!allowed.has(id)) errors.push(`${label}: unknown reference ${id}`); }
  function assertion(value:{sourceIds:string[];verification:string}, label:string) { references(value.sourceIds,sourceIds,label); if(!value.sourceIds.length && value.verification!=="unverified") errors.push(`${label}: bare claim must have source binding or be unverified`); }
  for(const t of catalog.tasks) references([t.scenarioId],scenarioIds,`task ${t.id}`);
  for(const p of catalog.products) { references(p.taskIds,taskIds,`product ${p.id}`); references([p.pricingSourceId],sourceIds,`product pricing ${p.id}`); references([...(p.policySourceIds??[]),...(p.regionSourceId?[p.regionSourceId]:[])],sourceIds,`product policy ${p.id}`); if(p.commercial&&!p.rights) errors.push(`product ${p.id}: commercial label needs a rights statement`); if(p.rights&&p.commercial!=="unread"&&!p.policySourceIds?.length) errors.push(`product ${p.id}: rights statement must cite the agreement`); p.claims.forEach((c,i)=>assertion(c,`product ${p.id} claim ${i}`)); }
  for(const m of catalog.methods) {
    references([m.taskId],taskIds,`method ${m.id}`); references(m.productIds,productIds,`method ${m.id}`); references(m.sourceIds,sourceIds,`method ${m.id}`);
    m.claims.forEach((c,i)=>assertion(c,`method ${m.id} claim ${i}`)); m.steps.forEach((s,i)=>{ assertion(s,`method ${m.id} step ${i}`); if(s.productId) references([s.productId],productIds,`method ${m.id} step ${i}`); });
    references(m.alternatives.map(a=>a.productId),productIds,`method ${m.id} alternative`); unique(m.steps,`method ${m.id} steps`);
    if(m.verification==="tested" && !m.testedAt) errors.push(`method ${m.id}: tested status requires testedAt`);
    if(!m.sample.label.includes("演示") && m.testedAt===null) errors.push(`method ${m.id}: untested specimen must be labeled 演示`);
  }
  for(const s of catalog.suites) {
    references([s.taskId],taskIds,`suite ${s.id}`); references(s.candidates.map(c=>c.productId),productIds,`suite ${s.id} candidates`);
    unique(s.dimensions,`suite ${s.id} dimensions`); unique(s.gates,`suite ${s.id} gates`); unique(s.cases,`suite ${s.id} cases`); unique(s.candidates,`suite ${s.id} candidates`);
    if(Math.abs(s.dimensions.reduce((n,d)=>n+d.weight,0)-100)>0.000001) errors.push(`suite ${s.id}: weights must total 100`);
    if(new Set(s.cases.map(c=>c.input)).size!==s.cases.length) errors.push(`suite ${s.id}: cases need distinct frozen inputs`);
  }
  for(const u of catalog.updates) { references([u.sourceId],sourceIds,`update ${u.id}`);references(u.taskIds,taskIds,`update ${u.id}`);references(u.productIds,productIds,`update ${u.id}`); if(u.status==="published"&&!/[\u3400-\u9fff]/u.test(u.title)) errors.push(`update ${u.id}: published title must contain Chinese`); }
  for(const s of catalog.skills) references(s.sourceIds,sourceIds,`skill ${s.id}`);
  if(errors.length) throw new Error(errors.join("\n"));
  return catalog;
}

export function catalogHash(catalog: unknown): string { return createHash("sha256").update(JSON.stringify(catalog)).digest("hex"); }
