import test from "node:test";
import assert from "node:assert/strict";
import { CATALOG } from "../content/catalog.ts";
import { catalogHash, validateCatalog } from "../src/lib/catalog-validation.ts";

test("original catalogue covers all four scenarios and source registry",()=>{const c=validateCatalog(CATALOG);assert.equal(c.scenarios.length,4);assert.ok(c.sources.length>=15);for(const s of c.scenarios) assert.ok(c.tasks.filter(t=>t.scenarioId===s.id).length>=2);});
test("no seeded method pretends to have completed a live product test",()=>{for(const m of CATALOG.methods){assert.equal(m.testedAt,null);assert.equal(m.verification,"unverified");assert.match(m.sample.label,/演示/);}});
test("all four required method slices have all ten content fields",()=>{for(const slug of ["interview-proposal","meeting-actions","bookmark-kit","data-brief"]){const m=CATALOG.methods.find(m=>m.slug===slug)!;assert.ok(m);assert.ok(m.steps.length>=3&&m.steps.length<=8);assert.ok(m.prompt.length>30);assert.ok(m.stuck.length);assert.ok(m.checks.length);assert.ok(m.alternatives.length);assert.ok(m.sourceIds.length);assert.ok(m.fit&&m.notFit&&m.why&&m.sample.input&&m.sample.output);}});
test("unsupported claim fails validation rather than quietly publishing",()=>{const c=structuredClone(CATALOG);c.methods[0].claims[0]={text:"裸断言",sourceIds:[],verification:"vendor_claim"};assert.throws(()=>validateCatalog(c),/bare claim/);});
test("unsupported step fails unless explicitly unverified",()=>{const c=structuredClone(CATALOG);c.methods[0].steps[0].sourceIds=[];c.methods[0].steps[0].verification="tested";assert.throws(()=>validateCatalog(c),/bare claim/);c.methods[0].steps[0].verification="unverified";assert.doesNotThrow(()=>validateCatalog(c));});
test("unknown source binding is rejected",()=>{const c=structuredClone(CATALOG);c.methods[0].sourceIds=["missing"];assert.throws(()=>validateCatalog(c),/unknown reference missing/);});
test("unknown candidate product is rejected",()=>{const c=structuredClone(CATALOG);c.suites[0].candidates[0].productId="missing";assert.throws(()=>validateCatalog(c),/unknown reference missing/);});
test("weights cannot be silently renormalized",()=>{const c=structuredClone(CATALOG);c.suites[0].dimensions[0].weight-=1;assert.throws(()=>validateCatalog(c),/weights must total 100/);});
test("protocol case IDs and inputs are unique",()=>{const c=structuredClone(CATALOG);c.suites[0].cases[1]=structuredClone(c.suites[0].cases[0]);assert.throws(()=>validateCatalog(c),/duplicate ID|distinct frozen inputs/);});
test("method may not be called tested without a date",()=>{const c=structuredClone(CATALOG);c.methods[0].verification="tested";assert.throws(()=>validateCatalog(c),/tested status requires testedAt/);});
test("method missing a mandatory narrative field is rejected",()=>{const c=structuredClone(CATALOG);c.methods[0].why="";assert.throws(()=>validateCatalog(c));});
test("unprocessed English title cannot enter the published Chinese updates",()=>{const c=structuredClone(CATALOG);c.updates[0].title="Major release";assert.throws(()=>validateCatalog(c),/title must contain Chinese/);});
test("hash changes after a frozen packet is modified",()=>{const c=structuredClone(CATALOG);const before=catalogHash(c.suites[0]);c.suites[0].cases[0].input+=" changed";assert.notEqual(catalogHash(c.suites[0]),before);});
test("sources and price facts do not turn reference access into product validation",()=>{for(const p of CATALOG.products){
 // 写了“哪天看的”，就必须指得出官网价格页；没看过的必须明说。
 if(p.pricingCheckedAt){const source=CATALOG.sources.find(item=>item.id===p.pricingSourceId);assert.ok(source?.url.startsWith("https://"),p.id);assert.equal(source!.checkedAt?.slice(0,10),p.pricingCheckedAt.slice(0,10),p.id);assert.doesNotMatch(p.pricing,/未核验/,p.id);}
 else assert.match(p.pricing,/未核验/,p.id);
 assert.equal(p.modelRelation,"unknown");}});
