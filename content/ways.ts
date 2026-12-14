/**
 * 十三条用 AI 挣钱的路。名单和数字整理自希平 2026-12-13 的文章，用自己的话重写，只留和生意有关的事实。
 * 数字都是当事人自己晒的、文章转述的，没有人核实过。“难在哪”和“第一步”是我们写的。
 */
export const WAYS_SOURCE = { author: "希平", title: "2026年值得关注的150位用AI赚钱的博主合集", url: "https://x.com/xiping_ai/status/2131948044471935445", date: "2026-12-13" };
/** 美元按这个数粗算成人民币，只为了能画在一把尺子上。 */
export const USD = 7;
export type Kind = "product" | "craft" | "content" | "spread";
export const KIND: Record<Kind, { name: string; note: string }> = {
  product: { name: "做产品", note: "前面慢，做成以后能一直卖" }, craft: { name: "接活", note: "来钱快，时间卖完就没了" }, content: { name: "做内容", note: "靠账号，停更就停" }, spread: { name: "赚差价", note: "平台一改规则就断" },
};
export type Skill = "code" | "eye" | "talk" | "trade";
export const SKILL: Record<Skill, string> = { code: "能写点代码", eye: "有审美", talk: "会写会讲", trade: "懂某一行" };
/** 晒过的、能按月算的数。kept 是扣掉成本以后的，没写就只是收入。 */
export interface Shown { who: string; amount: number; usd?: boolean; months: number; kept?: boolean; raw: string; }
export interface Way {
  id: string; name: string; kind: Kind; skills: Skill[]; count: number; sells: string; charges: string; shown: Shown[]; /** 不能按月算的数，照写。 */ also: string[]; hard: string;
  ai: { label: string; href: string }[]; first: { text: string; href?: string; link?: string } | null; people: { name: string; handle: string; why: string }[];
  /** 条款上过不去的路：写清楚依据，不给第一步。 */ stop?: { text: string; links: { label: string; href: string }[] };
}
export const monthly = (item: Shown) => item.amount * (item.usd ? USD : 1) / item.months;
const TERMS = [{ label: "OpenAI 服务协议", href: "https://openai.com/policies/services-agreement/" }, { label: "Anthropic 条款", href: "https://www.anthropic.com/legal" }];
const test = (id: string, label: string) => ({ label, href: `/?test=${id}` });

export const WAYS: Way[] = [
  { id: "site", name: "AI 网站", kind: "product", skills: ["code"], count: 22, sells: "一个网页，只解决一件事：改简历、写剧本、生成图片。", charges: "订阅、按次、广告",
    shown: [
      { who: "Tony Dinh", amount: 1_000_000, usd: true, months: 12, raw: "TypingMind 到 2024 年 11 月，过去 12 个月营收超过 100 万美元" },
      { who: "赵纯想", amount: 53_619, usd: true, months: 1, raw: "编剧写作工具 Laper，30 天收入 53,619 美元" },
      { who: "小耳朵sir", amount: 40_000, usd: true, months: 1, raw: "最高的一个月 4 万美元" },
      { who: "哥飞", amount: 12_341, usd: true, months: 1, raw: "一个网站 30 天 12,341 美元" },
      { who: "Meepo", amount: 2_000, usd: true, months: 1, raw: "导航站 7 月收入 2,000 美元，其中网站上直接付的只有 195 美元" },
      { who: "哥飞", amount: 1_122, usd: true, months: 1, raw: "另一个网站 30 天 1,122 美元" },
      { who: "AwesomeYang", amount: 1_028, usd: true, months: 1, raw: "边上班边做导航站，30 天 1,028 美元" },
      { who: "Viking", amount: 3_500, months: 1, raw: "简单简历，淡季每月三四千元，最高的一个月 1 万元" },
    ], also: [], hard: "做出来不难，难在有人找得到。晒得出收入的人里，好几位天天讲的都是搜索流量。",
    ai: [test("webdev", "做网页，谁更行")], first: { text: "挑一件你自己每周都要重复做的事，让 AI 做成一个网页，发给三个同行用。没人用第二次，就换一件。" },
    people: [{ name: "哥飞", handle: "gefei55", why: "找词、做页面、拿搜索流量，讲得最细" }, { name: "Viking", handle: "vikingmute", why: "小生意的真实起伏，淡季也写" }, { name: "AwesomeYang", handle: "AwesomeYang_com", why: "有本职工作，业余做" }] },
  { id: "app", name: "AI App", kind: "product", skills: ["code"], count: 15, sells: "手机或电脑上的小应用，录屏、记账、背单词。", charges: "订阅、买断、内购", shown: [],
    also: ["谜底时钟：团队营收超过 100 万美元", "鱼总：单款营收超过 20 万美元，全靠自然流量", "ScreenSage Pro：累计 5.1 万美元"], hard: "要过应用商店审核，系统一升级就得跟着改。晒出来的多是累计数，看不出花了几年。",
    ai: [test("webdev", "做小工具，谁更行"), test("image", "画图标，谁更行")], first: { text: "先别上架。做个能跑的网页版，自己连用两周，还想打开再做成 App。" },
    people: [{ name: "61", handle: "liuyi0922", why: "小团队，公开和 AI 一起改代码的过程" }, { name: "鱼总", handle: "AI_Jasonyu", why: "做过二十多个 App，讲定价" }, { name: "少楠", handle: "plidezus", why: "flomo，靠会员过日子，不融资" }] },
  { id: "plugin", name: "AI 插件", kind: "product", skills: ["code"], count: 8, sells: "装在浏览器或编辑器里的小帮手，翻译、排版、看数据。", charges: "付费版、订阅", shown: [],
    also: ["沉浸式翻译：千万级用户，有订阅业务", "FeedSieve：曾有 5,000 名用户", "X Viral Monitor：曾有 3,000 名用户，有付费版"], hard: "长在别人的平台上，平台改版，它就可能失灵。文章里晒的多是用户数，很少晒收入。",
    ai: [test("webdev", "写小工具，谁更行")], first: { text: "找一个你每天要重复点十次的网页操作，让 AI 写成插件，先给自己用。" },
    people: [{ name: "fishchang", handle: "fishchang1024", why: "不会排版就做了个排版插件，需求抓得准" }, { name: "陈大黄", handle: "realchendahuang", why: "从清理垃圾评论这一件小事做起" }, { name: "Owen", handle: "OwenYoungZh", why: "沉浸式翻译，看一个插件怎么长大" }] },
  { id: "game", name: "AI 游戏", kind: "product", skills: ["code", "eye"], count: 11, sells: "微信、TapTap 上的小游戏，或者 Steam 上的独立游戏。", charges: "广告、买断、DLC",
    shown: [
      { who: "程序员小灰", amount: 42_238, months: 49 / 30, raw: "Steam 游戏《无为修仙传》上线 49 天，营收 42,238 元" },
      { who: "本山德彪", amount: 16_000, months: 1, raw: "微信小游戏，每月约 1.6 万元" },
      { who: "喵老弟", amount: 2_487.82, months: 1, raw: "一个月上线 6 款，不做推广，入账 2,487.82 元" },
      { who: "clanhj", amount: 2_000, months: 1, raw: "裸辞以后独立做，每月 2,000 多元" },
    ], also: [], hard: "上线前要注册、备案、过审，急不来。刚上线的收入最高，别拿头一个月去推一年。",
    ai: [test("webdev", "做能玩的网页，谁更行"), test("image", "画素材，谁更行")], first: { text: "花一个周末做一个一分钟就能玩完的小游戏，发给五个朋友，看谁玩第二遍。" },
    people: [{ name: "本山德彪", handle: "benshandebiao", why: "从注册、备案到开广告，写得全" }, { name: "clanhj", handle: "clanhj611", why: "每天公开收入，数字小，但真实感强" }, { name: "喵老弟", handle: "MarkMFFF", why: "公开审核和上线的坑" }] },
  { id: "hardware", name: "AI 硬件", kind: "product", skills: ["code", "trade"], count: 10, sells: "会说话的玩具、桌面机器人、能记录的戒指和眼镜。", charges: "卖设备、订阅、改装", shown: [],
    also: ["FoloToy：2024 年卖出 2 万多件", "Reachy Mini：开售 5 天超过 100 万美元", "Beni 跟拍机器人：众筹超过 500 万美元"], hard: "芯片、打样、备货、售后，每一样都要先花钱。这条路上晒数字的，多半是有团队的公司。",
    ai: [test("work", "帮你写固件和文档，谁更行")], first: { text: "别开模具。买一块现成的开发板，做一个能对话的，摆在桌上用一个月。" },
    people: [{ name: "LE", handle: "lewangx", why: "把旧玩具改成会说话的" }, { name: "Eric Migicovsky", handle: "ericmigi", why: "选芯片、打样、为什么延期，都写出来" }] },
  { id: "video", name: "AI 视频", kind: "craft", skills: ["eye"], count: 14, sells: "短片、漫剧、给品牌做的广告片。", charges: "平台分成、品牌单、定制、教学",
    shown: [{ who: "一个 3 万粉的视频号", amount: 2_500, months: 1, raw: "TanLu 拆解过的号，靠内容收益每月两三千元" }, { who: "作者的朋友", amount: 2_500, months: 1, raw: "辞职全职做漫剧，折腾半年，每月两三千元，最后放弃" }],
    also: ["船长：两条 27 秒的片子，各收 500 元，接口花掉 212 元", "黄叔：15 分钟的活，1,500 元"], hard: "最容易先花钱的一条路。文章开头那位朋友，电脑屏幕会员花了好几万，裸辞半年没回本，卖电脑时价格已经折半。",
    ai: [test("video", "做视频，谁更行"), { label: "把感觉做成作品", href: "/picks/feeling" }], first: { text: "一分钱设备别买。给一家认识的小店做一条 15 秒的片子，问老板愿不愿意付钱。", href: "/picks/feeling#earn", link: "第一单怎么开始" },
    people: [{ name: "船长", handle: "jiaan252001", why: "收多少、花多少，两头都晒" }, { name: "西堂", handle: "xitang_ai", why: "4 个月做 5 部漫剧，讲产能和签约" }, { name: "黄叔", handle: "PMbackttfuture", why: "什么样的代做单有人付钱" }] },
  { id: "image", name: "AI 生图和设计", kind: "craft", skills: ["eye"], count: 10, sells: "职业照、商品图、海报、表情包。", charges: "定制、模板、工具、教学", shown: [],
    also: ["HeadshotPro 职业照：累计超过 1,000 万美元", "超级峰的表情包小程序：累计几十万元"], hard: "单张图谁都会出。有人付钱的，都只盯一种用途做。",
    ai: [test("poster", "海报和商品图，谁更行"), test("edit", "改图，谁更行")], first: { text: "挑一种用途，比如商品图，做十张，拿给三个开店的人，问哪张他愿意直接用。", href: "/picks/feeling#earn", link: "第一单怎么开始" },
    people: [{ name: "Adam", handle: "Adam38363368936", why: "香水、护肤品、咖啡，商品图连提示词一起放" }, { name: "超级峰", handle: "Mileson07", why: "一个小需求做成小程序" }, { name: "Danny Postma", handle: "dannypostma", why: "把一种照片做成一门生意" }] },
  { id: "fde", name: "进企业做 AI 落地", kind: "craft", skills: ["trade", "code"], count: 12, sells: "到客户那里，把 AI 接进他原来的活。行话叫 FDE。", charges: "项目费、陪跑、维护", shown: [],
    also: ["唯庸：早期一单几千到一两万元，营收过百万，利润不到 10%。后来只接 2 万到 20 万元的"], hard: "小单子要求多，越做越亏。先写清楚做什么、不做什么，比会写代码要紧。",
    ai: [test("business", "商业和财务，谁更行"), test("work", "自己把活干完，谁更行")], first: { text: "找一个你干过的行业，约一位熟人聊半小时，回来写一页提案。", href: "/methods/interview-proposal", link: "照着写提案" },
    people: [{ name: "唯庸", handle: "weiyong_wang", why: "复盘利润，连亏在哪都写" }, { name: "Jackson li", handle: "Jackson77li", why: "只做财务自动化，窄而深" }, { name: "Hedy Zhang", handle: "xiaomanhedy", why: "怎么和传统行业的老板聊出订单" }] },
  { id: "training", name: "AI 培训", kind: "craft", skills: ["talk", "trade"], count: 10, sells: "课程、企业内训、手把手带做。", charges: "按人、按场、按项目", shown: [],
    also: ["曾哥：两天一晚的课 3,980 元，陪跑 20 万元起；几项业务两年合计 500 多万元"], hard: "讲得热闹不够，学员得带着一件做完的东西走，才会有人介绍下一场。",
    ai: [{ label: "做课件，用哪个", href: "/picks/deck" }, test("chinese", "中文问答，谁更行")], first: { text: "给同事讲一次，30 分钟，只教一件事。一周后问问，谁真的在用。", href: "/methods/study-tutorial", link: "照着写教程" },
    people: [{ name: "曾哥", handle: "zengge1984", why: "为什么从大项目退回来做培训" }, { name: "程序员鱼皮", handle: "yupi996", why: "把项目拆成一步步的课" }, { name: "Yihui", handle: "yihui_indie", why: "自己做产品，再把过程做成课" }] },
  { id: "geo", name: "让 AI 推荐你的客户", kind: "craft", skills: ["talk", "trade"], count: 9, sells: "帮品牌出现在 AI 的回答里。行话叫 GEO。", charges: "咨询、代运营、数据工具",
    shown: [{ who: "余温", amount: 45_000, months: 1, raw: "自己的产品，日收入从几百元做到 1,000 到 2,000 元，新增主要来自 ChatGPT 推荐" }], also: ["光头牛哥：两个月做了 20 多个案例"], hard: "没人能保证 AI 一定提到谁。谁答应你排名，谁就在冒险。",
    ai: [test("search", "联网查资料，谁更行")], first: { text: "拿三个 AI，各问十遍“你所在的城市哪家店好”，记下它们提到谁、引用了哪里。这张表就是第一份样品。" },
    people: [{ name: "姚金刚", handle: "yaojingang", why: "整理过开源的白皮书" }, { name: "光头牛哥", handle: "guangtouniuge", why: "只做豆包和本地商家" }, { name: "余温", handle: "gkxspace", why: "拿自己的产品试，数字都公开" }] },
  { id: "media", name: "AI 自媒体", kind: "content", skills: ["talk", "eye"], count: 16, sells: "一个有人信的账号，讲工具、讲做法。", charges: "商单、平台分成、付费内容、社群",
    shown: [
      { who: "空格", amount: 80_000, months: 1, raw: "副业，单月收入 8 万多元" },
      { who: "nana", amount: 200_000, months: 3, raw: "三个月累计 20 多万元" },
      { who: "王大浪", amount: 500_000, months: 12, kept: true, raw: "跨境内容，年利润 50 万元以上" },
      { who: "huangserva", amount: 300_000, months: 8, raw: "8 个月赚了 30 多万元" },
      { who: "黄小木", amount: 200_000, months: 6, raw: "半年变现 20 多万元" },
      { who: "木马人", amount: 15_000, months: 1, raw: "副业，每月稳定 1 万到 2 万元" },
    ], also: ["熊叔：4 篇付费文章收入超过 6.6 万元"], hard: "收入跟着账号走，停更就停。接商单要标明是广告，没用过的东西别写体验。",
    ai: [test("writing", "写东西，谁更行"), { label: "写文案，用哪个", href: "/picks/copy" }], first: { text: "把这周学会的一招写成一篇，发三个平台。哪里有人追问，就先在哪里写满十篇。", href: "/picks/copy#use", link: "照着写一篇" },
    people: [{ name: "木马人", handle: "cnyzgkc", why: "有本职工作，每月的数很稳" }, { name: "黄小木", handle: "ai_xiaomu", why: "接商单的过程摊开讲" }, { name: "熊叔", handle: "xionghuanwei", why: "怎么让人为文章付钱" }] },
  { id: "topup", name: "会员代充", kind: "spread", skills: ["talk"], count: 9, sells: "替人开通国外 AI 的会员，赚一点差价。", charges: "差价、代理费",
    shown: [{ who: "天策", amount: 70_000, months: 1, kept: true, raw: "近三个月流水约 140 万元，利润率约 15%，每月到手约 7 万元" }], also: ["Yue：单日成交过万元，利润率约 5%", "子砚：220 元拿货，300 元卖出", "无岸：一笔 550 元的售后，自己全赔"], hard: "流水好看，利润薄，售后全归你。", ai: [], first: null, people: [],
    stop: { text: "我们不教这条路。OpenAI 的协议不许转卖、出租账号，也不许买卖密钥；Anthropic 的政策不许转卖和代理接入。账号说没就没，钱得你退。", links: TERMS } },
  { id: "relay", name: "接口中转站", kind: "spread", skills: ["code"], count: 9, sells: "把国外大模型的接口转手卖出去。", charges: "按量、额度包",
    shown: [
      { who: "鱼仔", amount: 200_000, usd: true, months: 7, kept: true, raw: "5 月到 11 月，累计毛利 20 万美元" },
      { who: "胡八道", amount: 12_000, usd: true, months: 1, raw: "30 天收入 1.2 万美元" },
      { who: "泊舟", amount: 580_000, months: 8, raw: "3 月到 10 月，变现 58 万元" },
      { who: "带土", amount: 240_000, months: 5, kept: true, raw: "6 月到 10 月底，净利润约 24 万元" },
      { who: "FlashCoding", amount: 10_700, months: 1, raw: "开站 31 天，收入 10,700 元" },
    ], also: ["Trans86：两周 3 个付费用户，3,300 元"], hard: "数看着大，也最不稳：货源是别人的，平台一封就断。", ai: [], first: null, people: [],
    stop: { text: "我们不教这条路。转卖接口、拿会员账号搭号池，都写在两家的禁止条款里。买的人也有风险：你的内容要先经过别人的服务器。", links: TERMS } },
];
