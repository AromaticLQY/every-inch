import type { Catalog, Method } from "./domain.ts";
import { rankMethods } from "./search.ts";

export interface MethodFilters {
  task?:string; scenario?:string; q?:string; difficulty?:string; maxMinutes?:number;
  budget?:string; language?:string; privacy?:string; verification?:string; input?:string; output?:string;
}
/** 按条件挑方法，再按搜的字排序。不碰数据库，浏览器里也能用。 */
export function filterMethods(c:Catalog, filters:MethodFilters={}):Method[] {
  const tasks=new Map(c.tasks.map(t=>[t.id,t]));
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
