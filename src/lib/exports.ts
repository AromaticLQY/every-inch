import { FETCHED, jobCost, place } from "./arena.ts";
import { ALL_TESTS } from "./arena-tests.ts";
import { anySheet } from "./all-boards.ts";
import { MAKERS } from "./makers.ts";
import { ALL, META, rowOf } from "./models.ts";
import { CARD_NAME, DATA_NAME, LEVEL_NAME, OSS_FETCHED, ossRows, repoUrl } from "./oss.ts";
import { MODELS } from "../../content/models.data.ts";

const ARENA_LINK = "https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset";
type Cell = string | number | boolean | null | undefined;
const cell = (value: Cell) => { const text = value === null || value === undefined ? "" : typeof value === "boolean" ? (value ? "是" : "否") : String(value); return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text; };
/** 开头那个看不见的记号，是给 Excel 认中文用的。 */
export const csv = (head: string[], rows: Cell[][]): string => `\uFEFF${[head, ...rows].map(row => row.map(cell).join(",")).join("\r\n")}\r\n`;

/** 能整份拿走的数据。原数据都允许转载，条件是写明出处。 */
export interface DataFile { name: string; title: string; what: string; date: string; rows: number; credit: string; make: () => string }
const boards = () => ALL_TESTS.flatMap(test => { const sheet = anySheet(test.id); return sheet ? place(sheet.entries).map(row => [test.label, test.asks, row.from, row.to, row.product, row.model, row.company, row.unsure ? null : row.home, row.score, row.low, row.high, row.votes, sheet.date]) : []; });
const models = () => ALL.map(model => { const row = rowOf(model.slug)!, exam = (id: "science" | "maths" | "facts" | "code" | "look") => row.exams?.[id]?.[0]; return [model.name, model.product, MAKERS[model.org].company, model.home, model.released, model.open, row.eci?.[0], row.eci?.[1], row.eci?.[2], exam("science"), exam("maths"), exam("facts"), exam("code"), exam("look"), row.made_up?.[0], row.price?.[0], row.price?.[1], row.price ? Math.round(jobCost({ input: row.price[0], output: row.price[1] }) * 1000) / 1000 : null, row.context, row.cutoff]; });
export const FILES: DataFile[] = [
  { name: "blind-tests.csv", title: "全部盲测榜", what: `${ALL_TESTS.length} 项盲测，每一款的分数、误差、票数，和误差算进去以后的名次。“国内”那一栏空着，是能不能直接用还没核到`, date: FETCHED, rows: boards().length, credit: "LMArena，CC BY 4.0。产品的中文叫法和名次是我们换算的。", make: () => csv(["项目", "问的是什么", "最好排第几", "最差排第几", "产品", "型号", "公司", "国内", "分数", "分数下限", "分数上限", "票数", "数据日期"], boards()) },
  { name: "models.csv", title: "型号库", what: "每一款的综合考试、五套单项考试、编造率、报价和发布日期", date: META.fetchedAt, rows: ALL.length, credit: "考试：Epoch AI，CC BY 4.0。编造率：Vectara，Apache 2.0。规格和报价：models.dev，MIT。", make: () => csv(["型号", "产品", "公司", "国内", "发布日期", "权重公开", "综合考试", "综合考试下限", "综合考试上限", "研究生理科题 %", "难数学题 %", "冷知识 %", "写整个程序 %", "看照片挑错 %", "编造率 %", "读 100 万 token 美元", "写 100 万 token 美元", "一份活美元", "一次能读 token", "知识截止"], models()) },
  { name: "models.json", title: "型号库，给程序用的", what: "同一份数据，另带每款在各项盲测里的分数和思考档位", date: META.fetchedAt, rows: ALL.length, credit: "同上，盲测部分来自 LMArena，CC BY 4.0。", make: () => JSON.stringify({ fetchedAt: META.fetchedAt, sources: { tests: ["LMArena", "CC BY 4.0", ARENA_LINK], exams: ["Epoch AI", "CC BY 4.0", "https://epoch.ai/benchmarks"], made_up: ["Vectara", "Apache-2.0", "https://github.com/vectara/hallucination-leaderboard"], price: ["models.dev", "MIT", "https://models.dev"] }, models: MODELS }) },
  { name: "open-source.csv", title: "开源工具", what: "每个项目好不好装、要不要显卡、许可证、收藏数和最近一版", date: OSS_FETCHED, rows: ossRows.length, credit: "收藏数和版本来自 GitHub，其余是我们读各家说明写的。", make: () => csv(["名字", "做什么", "好不好装", "显卡", "材料去哪", "许可证", "能不能商用", "收藏数", "最近一版", "地址"], ossRows.map(item => [item.name, item.does, LEVEL_NAME[item.level], CARD_NAME[item.card], DATA_NAME[item.data], item.licence, item.rights, item.fact.stars, item.version, repoUrl(item.repo)])) },
];
export const fileOf = (name: string): DataFile | undefined => FILES.find(item => item.name === name);
/** 存到电脑上的名字，带日期，几份放一起分得清。 */
export const savedAs = (file: DataFile): string => file.name.replace(/\.(\w+)$/, `-${file.date}.$1`);
