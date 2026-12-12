/** Public content service. Pages never read files or database tables directly. */
import { getMethodSnapshot, readCatalog } from "../server/repository.ts";
import { getEvaluationReport } from "../server/evaluation.ts";
import { publicCatalog } from "../server/publication.ts";
import type { Catalog, EvaluationReport, Method } from "./domain.ts";
import { publicProductFacts } from "../server/catalog-admin.ts";
import { rankMethods } from "./search.ts";

export interface MethodFilters {
  task?:string; scenario?:string; q?:string; difficulty?:string; maxMinutes?:number;
  budget?:string; language?:string; privacy?:string; verification?:string; input?:string; output?:string;
}
export async function getCatalog():Promise<Catalog> { return publicCatalog(readCatalog()); }
export async function getTasks(scenario?:string) { const c=await getCatalog(); return c.tasks.filter(t=>!scenario||t.scenarioId===scenario); }
export async function getTask(id:string) { return (await getCatalog()).tasks.find(t=>t.id===id||t.slug===id); }
export async function getScenarios() { return (await getCatalog()).scenarios; }
export async function getScenario(id:string) { return (await getCatalog()).scenarios.find(s=>s.id===id||s.slug===id); }
export async function getProducts() { return (await getCatalog()).products; }
export const getTools = getProducts;
export async function getProduct(id:string) { return (await getCatalog()).products.find(p=>p.id===id||p.slug===id); }
export const getTool = getProduct;
export async function getSources() { return (await getCatalog()).sources; }
export async function getSource(id:string) { return (await getCatalog()).sources.find(s=>s.id===id); }
export async function getMethods(filters:MethodFilters={}):Promise<Method[]> {
  const c=await getCatalog(), tasks=new Map(c.tasks.map(t=>[t.id,t]));
  const query=(filters.q||"").trim();
  const eligible = c.methods.filter(m=>{
    const t=tasks.get(m.taskId);
    return (!filters.task||m.taskId===filters.task) && (!filters.scenario||t?.scenarioId===filters.scenario)
      && (!filters.difficulty||t?.difficulty===filters.difficulty) && (!filters.maxMinutes||Boolean(t&&t.minutes<=filters.maxMinutes))
      && (!filters.budget||m.budget===filters.budget) && (!filters.language||m.language===filters.language)
      && (!filters.privacy||m.privacy===filters.privacy) && (!filters.verification||m.verification===filters.verification)
      && (!filters.input||m.input.toLocaleLowerCase().includes(filters.input.toLocaleLowerCase()))
      && (!filters.output||m.output.toLocaleLowerCase().includes(filters.output.toLocaleLowerCase()));
  });
  if (!query) return eligible;
  const methods = new Map(eligible.map(method => [method.id, method]));
  return rankMethods(c, query, eligible).map(hit => methods.get(hit.id)!);
}
export async function getMethod(id:string) { return (await getCatalog()).methods.find(m=>m.id===id||m.slug===id); }
export async function getMethodVersion(id:string,version:number):Promise<Method|undefined> { return Number.isInteger(version)&&version>0?getMethodSnapshot(id,version):undefined; }
export async function getSuites(task?:string) { return (await getCatalog()).suites.filter(s=>!task||s.taskId===task); }
export const getEvaluations = getSuites;
export async function getSuite(id:string) { return (await getCatalog()).suites.find(s=>s.id===id||s.slug===id); }
export async function getEvaluation(id:string,environment:"live"|"fixture"="live"):Promise<EvaluationReport|undefined> { const suite=await getSuite(id); return suite?getEvaluationReport(suite.id,environment):undefined; }
export async function getUpdates() { return (await getCatalog()).updates.filter(u=>u.status==="published"); }
export async function getUpdate(id:string) { return (await getUpdates()).find(u=>u.id===id||u.slug===id); }
export async function getSkills() { return (await getCatalog()).skills; }
export async function getRelatedMethods(productId:string) { return (await getCatalog()).methods.filter(m=>m.productIds.includes(productId)); }
export async function getProductFacts(id:string) { return publicProductFacts(id); }
