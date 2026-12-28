import { LOCAL_MODELS, type LocalModel } from "../../content/local.ts";
import { LOCAL_FETCHED, LOCAL_FILES } from "../../content/local.data.ts";
import { INDEX } from "../../content/models.data.ts";
import { EXTRA, type LocalRow } from "./local-fit.ts";
import { MAKERS } from "./makers.ts";
import { records, rowOf } from "./models.ts";

const best = records(null);
const firstAt = (score: number) => { const step = best.find(item => item.score >= score); return step ? { name: step.name, date: step.date } : null; };
/** 型号库里的带误差；只在考试名单里的，没公布误差，就只有一个分。写了却对不上，说明名字改了，直接报错。 */
function examOf(item: LocalModel): LocalRow["score"] {
  if (!item.slug && !item.exam) return null;
  const known = item.slug ? rowOf(item.slug)?.eci : undefined, single = item.exam ? INDEX.find(([name]) => name === item.exam)?.[3] : undefined;
  if (known) return [known[0], known[1], known[2]];
  if (single === undefined) throw new Error(`${item.id} 写着考过，成绩单里却找不到`);
  return [single, single, single];
}
export const localRows: LocalRow[] = LOCAL_MODELS.map(item => {
  const [bytes, parts] = LOCAL_FILES[item.id], size = bytes / 1e9, exam = examOf(item), maker = MAKERS[item.org];
  const from = (host: string) => `ollama run ${host}/${item.repo}${item.tag === "latest" ? "" : `:${item.tag}`}`;
  return { id: item.id, name: item.name, org: item.org, mark: maker.name, home: maker.home, size, need: size * EXTRA, parts, score: exam, peer: exam ? firstAt(exam[0]) : null, active: item.active ?? null, licence: item.licence, slug: item.slug ?? null,
    run: item.split ? { home: null, away: `llama serve -hf ${item.repo}:${item.tag}` } : { home: item.foreignOnly ? null : from("modelscope.cn"), away: from("hf.co") },
    page: item.foreignOnly ? `https://huggingface.co/${item.repo}` : `https://modelscope.cn/models/${item.repo}/files` };
}).sort((a, b) => a.need - b.need);
/** 图上的横线：网上最强的那时候是什么水平。隔得太近的不画。 */
export const LEVELS = best.reduce<{ name: string; date: string; score: number }[]>((kept, step) => step.score >= 134 && step.score <= 161 && (!kept.length || step.score - kept[kept.length - 1].score >= 5.5) ? [...kept, { name: step.name, date: step.date, score: step.score }] : kept, []);
export const TOP_NOW = best[best.length - 1];
/** 同一款，压缩前后各考了多少分。 */
export const SQUEEZE = (() => { const full = rowOf("muse-glimmer-1-5")?.eci?.[0], small = rowOf("muse-glimmer-1-5-int4")?.eci?.[0]; return full && small ? { full, small } : null; })();
export { LOCAL_FETCHED };
