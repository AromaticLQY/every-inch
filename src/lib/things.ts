import { PICK_GROUPS, PICKS } from "../../content/picks.ts";
import { anySheet } from "./all-boards.ts";
import { bestOfEach, chance, place, type Sheet } from "./arena.ts";
import { withBlind } from "./blind.ts";
import { criticFor } from "./critic.ts";
import { crossCheck } from "./cross-check.ts";
import type { Product } from "./domain.ts";
import { monthOf, shortName } from "./evidence-label.ts";
import { strengthText, type ScenePick } from "./picks.ts";
import { firstOf } from "./scenes.ts";
import { steadyFor, turnLine } from "./steady.ts";
import { productOf } from "./tools.ts";

/** 首页一点就要给出来的那点东西：国内一个，国外一个，真人各选几次。十三件事一起下发，所以只留最少的。 */
export interface Side { product: string; model: string; /** 两边放在一起盲选，一百次里选它几次。 */ times: number; /** 同一边里和它分不出高下的。 */ ties: string[]; }
export interface Thing { slug: string; label: string; test: { id: string; label: string }; /** 这一项和这件事对不上的地方。 */ fit: string; close: boolean; home: Side; away: Side; }
/** 每件事看哪一项盲测。没有专门考这件事的，借最近的一项，并且说清楚是借的。 */
export const LEAD: Record<string, { test: string; fit: string }> = {
  deck: { test: "business", fit: "没有专门考做 PPT 的盲测，这里借“商业和财务”看底子。" },
  copy: { test: "writing", fit: "各国语言混在一起，没有单独的中文写作榜。" },
  resume: { test: "writing", fit: "没有专门考改简历的盲测，这里借“写东西”看底子。" },
  translate: { test: "chinese", fit: "没有专门考翻译的盲测，这里借“中文问答”看底子。" },
  research: { test: "search", fit: "挑答案的人不一定逐条点开过出处。" },
  table: { test: "document", fit: "没有专门考看表格的盲测，这里借“读文件”看底子。" },
  contract: { test: "law", fit: "各国的法律混在一起，没有单独考中国法律。" },
  meeting: { test: "long", fit: "没有专门考理纪要的盲测，这里借“长提问”看底子。" },
  poster: { test: "poster", fit: "没有专门考中文字写得对不对。" },
  video: { test: "video", fit: "比的是单个镜头，不考前后连不连得上。" },
  feeling: { test: "image", fit: "没有专门考做系列作品的盲测，这里借“画图”看底子。" },
  code: { test: "webdev", fit: "看的是做出来的样子，不看代码好不好维护。" },
  homework: { test: "homework", fit: "看的是讲得好不好，答案自己还要核。" },
};
export const ORDER = PICK_GROUPS.flatMap(group => group.slugs);
const pickOf = (slug: string) => PICKS.find(item => item.slug === slug)!;
/** 去掉“用多大力气”和日期尾巴。 */
const brief = (model: string) => model.replace(/\s*\([^)]*\)$/, "").replace(/-20\d{6}$/, "").replace(/-preview$/i, "");
export function split(sheet: Sheet): Pick<Thing, "close" | "home" | "away"> | null {
  const pool = (home: boolean) => place(bestOfEach(sheet.entries.filter(item => item.home === home && !item.unsure))), home = pool(true), away = pool(false);
  if (sheet.test.how !== "vote" || !home.length || !away.length) return null;
  const times = chance(home[0].score, away[0].score), side = (rows: typeof home, value: number): Side => ({ product: rows[0].product, model: brief(rows[0].model), times: value, ties: rows.slice(1).filter(row => row.top).map(row => row.product) });
  return { close: home[0].high >= away[0].low && away[0].high >= home[0].low, home: side(home, times), away: side(away, 100 - times) };
}
export function things(): Thing[] {
  return ORDER.map(slug => {
    const { test, fit } = LEAD[slug], sheet = anySheet(test), sides = sheet && split(sheet);
    if (!sheet || !sides) throw new Error(`${slug} 要看的“${test}”这一项取不到两边的数`);
    return { slug, label: pickOf(slug).short, test: { id: test, label: sheet.test.label }, fit, ...sides };
  });
}

/** 这种情况推荐的，是不是刚才两半里说的那两款（Kimi Work 算 Kimi 的）。 */
export const sameAsLead = (name: string | null, lead: { home: Pick<Side, "product">; away?: Pick<Side, "product"> }) => Boolean(name && [lead.home, lead.away].some(side => side && name.startsWith(side.product)));
export interface Quick { url: string; step: number | null }
/** 能聊天的，拿第一条提示词；只画图做视频的，拿轮到它的那一步。 */
function quickOf(name: string, steps: ScenePick["steps"], products: Product[]): Quick | undefined {
  const product = products.find(item => item.id === productOf(name)); if (!product?.url) return undefined;
  const chat = product.category === "AI 助手", step = steps.findIndex(item => item.prompt && (chat || /选出来/.test(item.tool)));
  return { url: product.url, step: step < 0 ? null : step };
}
/** 选好一件事以后才取的那一份：你的情况、头一条提示词、哪里会做砸。 */
export interface ThingDetail {
  slug: string; label: string; ask: string; first: string;
  cases: { id: string; label: string; pick: string | null; say: string; because: string; unless: string; proof: string; blind: string | null; /** 挑错的时候换谁。 */ swap: string | null; local?: true }[];
  steps: { title: string; tool: string; check: string; prompt?: string }[]; swap: { bad: string; good: string } | null; rescues: { problem: string; fix: string }[];
  /** 上半屏那个按钮：打开谁家，顺手带走第几步的提示词。没有能直接贴的，只打开；官网没登记的，没有这个按钮。 */ quick: { home?: Quick; away?: Quick };
  /** 工具名对应的官网，复制完直接去。 */ open: Record<string, string>; /** 这里面能聊天的几款。 */ chat: string[]; /** 榜首换得勤不勤。往期不够的没有。 */ steady: string | null; /** 顺手能接着做的下一件。 */ next: { slug: string; label: string }[];
}
export function detailOf(slug: string, products: Product[]): ThingDetail | null {
  const raw = PICKS.find(item => item.slug === slug); if (!raw) return null;
  const pick: ScenePick = withBlind(raw), idea = pick.ideas.find(item => item.bad && item.good), names = [...new Set(pick.conditions.flatMap(item => item.pick ?? []))], group = PICK_GROUPS.find(item => item.slugs.includes(slug))!.slugs;
  const sides = split(anySheet(LEAD[slug].test)!)!;
  // 上半屏刚说完用谁，下半屏先亮着的那种情况要接得上；接不上才用场景页的默认。
  const usual = firstOf(pick), first = sameAsLead(usual.pick, sides) ? usual : pick.conditions.find(item => sameAsLead(item.pick, { home: sides.home })) ?? usual;
  const [past] = steadyFor(slug, LEAD[slug].test), home = Boolean(past?.home.rows.length);
  const url = (name: string) => products.find(item => item.id === productOf(name))?.url;
  return {
    slug, label: pick.short, ask: pick.chooseTitle, first: first.id,
    cases: pick.conditions.map(item => { const from = item.evidence.flatMap(id => pick.evidence.find(entry => entry.id === id) ?? []); return { id: item.id, label: item.label, pick: item.pick, say: item.pick ?? item.instead!, because: item.because, unless: item.unless, proof: `${strengthText(item, pick.evidence)}${from.length ? `：${from.map(entry => `${shortName(entry.name)}，${monthOf(entry.testedAt)}`).join("；")}` : ""}`, blind: crossCheck(slug, item.pick)?.say ?? null, swap: criticFor(slug, item.pick, products)?.name ?? null, ...(item.local ? { local: item.local } : {}) }; }),
    steps: pick.steps.map(({ title, tool, check, prompt }) => ({ title, tool, check, ...(prompt ? { prompt } : {}) })),
    swap: idea ? { bad: idea.bad!, good: idea.good! } : null, rescues: pick.rescues.slice(0, 4),
    quick: { home: quickOf(sides.home.product, pick.steps, products), away: quickOf(sides.away.product, pick.steps, products) },
    open: Object.fromEntries([...new Set([sides.home.product, ...names, sides.away.product, ...pick.conditions.flatMap(item => criticFor(slug, item.pick, products)?.name ?? [])])].flatMap(name => { const link = url(name); return link ? [[name, link]] : []; })),
    chat: names.filter(name => products.find(item => item.id === productOf(name))?.category === "AI 助手"),
    steady: past ? `“${past.sheet.test.label}”这项盲测，${turnLine(past, home)}。` : null,
    next: [...new Set([...group.slice(group.indexOf(slug) + 1), ...group.slice(0, group.indexOf(slug)), ...ORDER])].filter(other => other !== slug).slice(0, 2).map(other => ({ slug: other, label: pickOf(other).short })),
  };
}
