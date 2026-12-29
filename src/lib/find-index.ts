import { GLOSSARY } from "../../content/glossary.ts";
import { OSS } from "../../content/oss.ts";
import { PICKS } from "../../content/picks.ts";
import { KIND, WAYS } from "../../content/ways.ts";
import { keyOf } from "./arena.ts";
import { ALL_TESTS } from "./arena-tests.ts";
import type { Catalog } from "./domain.ts";
import type { Find } from "./find.ts";
import { MAKERS } from "./makers.ts";
import { promptShelf } from "./prompts.ts";
import { ALL } from "./models.ts";
import { notes, type NoteId } from "./notes.ts";
import { money } from "./price.ts";
import { PRODUCT_ALIASES } from "./search.ts";

/** 站里能去的几页，说法照着人会打的字来。 */
export const PAGES: Find[] = [
  { k: "page", t: "比一比 AI", s: "35 项真人盲测，谁排在前面", u: "/", w: "首页 排行榜 榜单 排名 哪个ai好 哪个ai最好 最强" },
  { k: "page", t: "帮我挑一个", s: "说清要做什么、有什么条件，算出先试哪个", u: "/choose", w: "推荐 选哪个 选择 怎么选 新手" },
  { k: "page", t: "按事情选", s: `${PICKS.length} 件常做的事，各用哪个 AI、怎么做`, u: "/picks", w: "场景 做什么 用途 全部" },
  { k: "page", t: "型号库", s: `${ALL.length} 款放进一张表，考试、盲测、编造率、价钱一起看`, u: "/models", w: "模型 参数 性价比 便宜 价格 api 开源" },
  { k: "page", t: "摆一起比", s: "最多四家，一项一项对着看", u: "/versus", w: "对比 比较 vs pk" },
  { k: "page", t: "测评数据", s: "每一份成绩从哪来、可信到什么程度", u: "/evaluations", w: "测试 评测 benchmark 来源" },
  { k: "page", t: "最近变化", s: "榜上动了什么，要不要跟着换", u: "/discover", w: "更新 新闻 动态 新模型" },
  { k: "page", t: "照着做", s: "一步一步的做法，材料和要说的话都写好了", u: "/methods", w: "教程 方法 怎么做 练手" },
  { k: "page", t: "提示词", s: `${promptShelf().length} 条，空着的地方当场填，填完复制`, u: "/prompts", w: "prompt 模板 咒语 话术 复制 指令 小工序" },
  { k: "page", t: "怎么搭配", s: "一件事拆成几步，每步交给哪个 AI，做完交什么给下一步", u: "/stacks", w: "组合 工作流 流程 分工 接力 搭配 配合 几个AI一起用" },
  { k: "page", t: "学会和赚钱", s: "13 条路，从会用到有人付钱", u: "/routes", w: "副业 赚钱 挣钱 学习 入门 接单 搞钱 变现" },
  { k: "page", t: "看懂 AI", s: "常被问到的几个问题，再加一份名词解释", u: "/learn", w: "科普 知识 名词 术语 入门" },
  { k: "page", t: "分数怎么来的", s: "盲测怎么做、误差怎么看、说明不了什么", u: "/method", w: "方法论 误差 elo 可信" },
  { k: "page", t: "工具库", s: "每个工具的价钱、条款和成绩", u: "/tools", w: "产品 软件 会员 价格 免费 免费版 商用 版权 授权 国内能用 隐私 泄露" },
  { k: "page", t: "你的电脑，能跑哪款", s: "拉到你的内存，看装得下的里面谁最强", u: "/local", w: "本地 部署 离线 内存 显存 显卡 ollama 隐私 泄露 保密 自己装 大模型 mac 苹果 笔记本 能跑 电脑配置 配置" },
  { k: "page", t: "开源工具", s: `${OSS.length} 个能装在自己电脑上的，好不好装、能不能商用`, u: "/open-source", w: "github 本地 部署 离线 免费 自建 隐私 显卡" },
  { k: "page", t: "我的记录", s: "收藏的方法和跟做到哪一步", u: "/me/trials", w: "收藏 历史 进度" },
];
/** 人会怎么搜这几篇。 */
const NOTE_WORDS: Record<NoteId, string> = { yearly: "会员 年费 包年 包月 月付 年付 订阅 续费 多少钱 划算 值不值 买哪个 充值", code: "写代码 编程 程序 代码 coding 改代码 cursor 报错 网页", lines: "选型 区别 pro flash mini 旗舰 小号", price: "性价比 便宜 价格 划算", think: "思考 深度思考 推理 慢", vote: "盲测 跑分 榜单 考试", madeup: "幻觉 编造率 编造 胡说 瞎编 不准", gap: "国产 国内 国外 差距 追上", open: "开源 本地部署 私有化 下载 自己装", context: "上下文 长文本 字数 token 太长", cost: "api 接口 价格 成本 计费 多少钱" };
export function findIndex(catalog: Catalog): Find[] {
  return [
    ...PAGES,
    ...PICKS.map((item): Find => ({ k: "scene", t: item.title, s: item.ask, u: `/picks/${item.slug}`, w: `${item.short}、${item.keywords.join("、")}` })),
    ...catalog.products.map((item): Find => ({ k: "tool", t: item.name, s: item.category, u: `/tools/${item.slug}`, w: (PRODUCT_ALIASES[item.id] ?? []).join("、"), m: item.name, id: item.slug })),
    ...OSS.map((item): Find => ({ k: "tool", t: item.name, s: item.does, u: `/open-source#${item.id}`, w: item.keywords, m: item.name })),
    // 榜上有、工具库里没单独写的几家。
    ...Object.entries(MAKERS).filter(([org]) => !catalog.products.some(item => item.slug === keyOf(org)) && ALL.some(item => item.org === org)).map(([org, maker]): Find => ({ k: "tool", t: maker.name, s: maker.company, u: `/tools/${keyOf(org)}`, m: maker.name, id: keyOf(org) })),
    // 同样对得上的，新的在前。
    ...[...ALL].sort((a, b) => b.released.localeCompare(a.released)).map((item): Find => ({ k: "model", t: item.name, s: [item.eci && `综合考试 ${item.eci[0]}`, item.cost !== null && `一份活 ${money(item.cost)}`].filter(Boolean).join("，") || item.product, u: `/models/${item.slug}`, w: `${item.product} ${item.slug.replaceAll("-", " ")}`, m: item.product, id: item.slug })),
    ...ALL_TESTS.map((item): Find => ({ k: "test", t: item.label, s: item.asks, u: `/?test=${item.id}`, w: item.doing })),
    ...notes().map((item): Find => ({ k: "note", t: item.title, s: item.answer, u: `/learn/${item.id}`, w: NOTE_WORDS[item.id] })),
    ...catalog.methods.map((item): Find => ({ k: "method", t: item.title, s: item.output, u: `/methods/${item.slug}`, w: catalog.tasks.find(task => task.id === item.taskId)?.aliases.join("、") })),
    ...promptShelf().map((item): Find => ({ k: "prompt", t: item.title, s: `${item.label}，${item.blanks ? `${item.blanks} 个空填好就能复制` : item.paste ? "贴上材料就能用" : "直接能用"}`, u: `/prompts#${item.id}`, w: `${item.label} ${PICKS.find(pick => pick.slug === item.scene)!.keywords.slice(0, 4).map(word => `${word}提示词`).join(" ")}` })),
    ...WAYS.map((item): Find => ({ k: "way", t: item.name, s: `${KIND[item.kind].name}，${item.sells}`, u: `/routes#way-${item.id}`, w: "赚钱 副业 变现" })),
    ...GLOSSARY.map((item): Find => ({ k: "word", t: item.name, s: item.is, u: `/learn#${item.id}`, w: item.also?.join("、") })),
  ];
}
