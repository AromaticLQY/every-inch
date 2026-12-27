import type { ArenaPart } from "../../content/arena.data.ts";

/** 综合指数、考试都带误差。step 是考这个分时开的思考档位。 */
export type Exam = [score: number, error: number, step: string];
export type Vote = [score: number, low: number, high: number, votes: number, step: string, place: number];
export type ExamId = "science" | "maths" | "facts" | "code" | "look";
/** 型号库里的一行，由 scripts/update-models.py 生成。查不到的就没有这个字段。 */
export interface ModelRow { slug: string; name: string; org: string; released: string; /** 权重公开，可以自己装。 */ open?: boolean; /** 会先想一会儿再答。 */ thinks?: boolean; /** 除了文字还能读什么。 */ reads?: ("image" | "pdf" | "audio" | "video")[]; /** 一次最多读多少 token。 */ context?: number; output?: number; /** 知识截止到哪个月。 */ cutoff?: string; price?: [input: number, output: number, cache: number]; /** 官网已经不单独卖，报价取自哪家云。 */ via?: string; eci?: [score: number, low: number, high: number]; exams?: Partial<Record<ExamId, Exam>>; made_up?: [rate: number, answered: number]; /** 同一款开不同档位，各考多少分。 */ ladder?: Partial<Record<ExamId, Record<string, number>>>; tests?: Record<string, Vote>; }
export type IndexRow = [name: string, org: string, released: string, score: number, open: 0 | 1];
/** 点到哪一项，从 /boards/<id> 取回来的东西。 */
export interface BoardFile { part: ArenaPart; /** 型号库里每一款在这一项的成绩，按 slug 找。 */ models: Record<string, Vote>; }
