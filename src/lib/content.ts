/** Public content service. Pages never read files or database tables directly. */
import { getMethodSnapshot, readCatalog } from "../server/repository.ts";
import { getEvaluationReport } from "../server/evaluation.ts";
import { publicCatalog } from "../server/publication.ts";
import type { Catalog, EvaluationReport, Method } from "./domain.ts";
import { publicProductFacts } from "../server/catalog-admin.ts";
import { filterMethods, type MethodFilters } from "./method-filter.ts";

export async function getCatalog():Promise<Catalog> { return publicCatalog(readCatalog()); }
export async function getProducts() { return (await getCatalog()).products; }
export async function getProduct(id:string) { return (await getCatalog()).products.find(p=>p.id===id||p.slug===id); }
export async function getMethods(filters:MethodFilters={}):Promise<Method[]> { return filterMethods(await getCatalog(), filters); }
export async function getMethodVersion(id:string,version:number):Promise<Method|undefined> { return Number.isInteger(version)&&version>0?getMethodSnapshot(id,version):undefined; }
export async function getSuites(task?:string) { return (await getCatalog()).suites.filter(s=>!task||s.taskId===task); }
export async function getSuite(id:string) { return (await getCatalog()).suites.find(s=>s.id===id||s.slug===id); }
export async function getEvaluation(id:string,environment:"live"|"fixture"="live"):Promise<EvaluationReport|undefined> { const suite=await getSuite(id); return suite?getEvaluationReport(suite.id,environment):undefined; }
export async function getUpdates() { return (await getCatalog()).updates.filter(u=>u.status==="published"); }
export async function getProductFacts(id:string) { return publicProductFacts(id); }
