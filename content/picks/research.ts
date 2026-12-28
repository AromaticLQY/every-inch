import type { ScenePick } from "../../src/lib/picks.ts";

export const RESEARCH: ScenePick = {
  slug: "research", line: "work", want: "我要", title: "把一件事查明白", short: "查资料", ask: "查资料、做调研，用哪个 AI？",
  lead: "它查得快，编起来也像真的。先说你最在意什么。",
  chooseTitle: "你最在意什么？", checkedAt: "2026-12-13",
  keywords: ["调研", "查资料", "研究", "搜索", "资料", "出处", "引用", "论文", "行业报告", "竞品", "选型", "notebooklm", "perplexity", "文献", "文献综述"],
  conditions: [
    { id: "fake", label: "最怕它编", pick: "千问", because: "香港大学的团队检查了六款深度研究。把六类错误加在一起，它最少，ChatGPT 只差一点。", unless: "这件事一定有答案。有答案的题它一道没答对，常说查不到。", strength: "one", evidence: ["hku"] },
    { id: "strict", label: "条件一条都不能漏", pick: "ChatGPT", because: "同一份测评里，它最守得住你给的条件，漏掉约 4%。别家漏 11% 到 29%。", unless: "它说得特别肯定的那几句。没有依据的话，它也说得像真的。", strength: "one", evidence: ["hku"] },
    { id: "new", label: "查的是刚出的新东西", pick: "Kimi", because: "有人问刚发布的小米 YU7，ChatGPT 和 Gemini 都查成了 SU7，只有它没查错。", unless: "那是去年六月的一道题。现在先让它说说你要查的是什么，说对了再查。", strength: "one", evidence: ["budui"] },
    { id: "mine", label: "资料已经在我手里", pick: "Gemini Notebook", because: "它以前叫 NotebookLM。官方说它只按你传的资料回答，每句话都能点回原文。", unless: "用不了海外产品。把文件传给 Kimi，让它每句话注明在第几页。", strength: "official", evidence: ["notebook"] },
    { id: "free", label: "不想花钱", pick: "千问", because: "四月的公告说，它的深度研究向所有人免费，报告能导出 Word 和 PDF。", unless: "用得很勤。公告没写一天能查几次。", strength: "official", evidence: ["qianwen"] },
    { id: "quick", label: "只想确认一个说法", pick: null, instead: "普通联网搜索就够", because: "有人检查了五万多个链接：深度研究给的有 10.7% 是编的，普通联网搜索是 4.8%。", unless: "要看很多份资料再比较。那就用深度研究，查完自己点链接。", strength: "one", evidence: ["penn"] },
    { id: "links", label: "最后要交出处", pick: null, instead: "让它把链接再点一遍", because: "同一份检查里，让 GPT-5.1 自己核对一遍，打不开的链接从 16% 降到不到 1%。", unless: "链接能打开，不等于内容对得上。最要紧的三条，自己读原文。", strength: "one", evidence: ["penn"] },
    { id: "stakes", label: "要拿去看病或者投钱", pick: null, instead: "只让它帮你列问题", because: "六款测下来，没有一款能一直靠得住。让它理出该问什么，答案找有资质的人要。", unless: "只是想先弄懂几个词。", strength: "own", evidence: ["hku"] },
  ],
  proof: {
    title: "查得越深，就越可靠吗？", tiles: [
      { big: "10.7%", text: "深度研究给的链接，有这么多从来不存在", detail: "两款合起来算：ChatGPT 3.5%，Gemini 13.3%。普通联网搜索是 4.8%。", evidence: "penn" },
      { big: "0 道", text: "有答案的题，千问一道没答对", detail: "可没有答案的题，它有 72% 认得出来。它宁可说查不到。", evidence: "hku" },
      { big: "0.6%", text: "让它自己点一遍，打不开的链接只剩这么多", detail: "点之前是 16%。GPT-5.1，435 道题。", evidence: "penn" },
    ],
    verdict: "它替你跑腿，不替你负责。多问一句“你点开看过吗”，比换一个更贵的 AI 管用。后半句是我们的判断，没有人直接测过。",
  },
  clashTitle: "两份检查，两个说法",
  clashes: [
    { about: "Gemini 靠得住吗？", good: "b", a: { text: "编出来的链接最多，占 13.3%", evidence: "penn" }, b: { text: "把六类错误加在一起，它排在中间", evidence: "hku" }, advice: "一个数链接，一个看整个过程，测的也都是旧版本。先点开它给的前三个链接，有一个打不开就换一款。" },
  ],
  ideas: [
    { title: "把问题缩小到能回答", text: "问得越大，它越只能说人人都知道的话。", bad: "帮我调研一下宠物行业", good: "在杭州养一只猫，一年体检要花多少钱？", evidence: [] },
    { title: "开查之前，让它先复述", text: "那次查错车的 ChatGPT，交回来一万九千多字，全是另一款车。先让它说一遍你要查什么，半分钟就能发现。", evidence: ["budui"] },
    { title: "每句话都标上是哪一种", text: "原文写着的、几份资料拼出来的、它自己猜的。三种话长得一样，分量差很多。", evidence: [] },
  ],
  drills: [
    { question: "报告写“市场规模 380 亿”，点开链接是篇公众号文章，也没说数字哪来的。怎么办？", options: [{ text: "有链接就行，写进去", why: "你只是把别人没说清的话又说了一遍。" }, { text: "顺着找最早说这个数的人，找不到就不用", why: "找到源头，才知道它算的是哪一年、算了哪些东西。", right: true }, { text: "写成“约 400 亿”", why: "改成约数，来路还是不明。" }] },
    { question: "想知道楼下能不能开咖啡店，先让 AI 查哪个？", options: [{ text: "咖啡行业的前景", why: "太大了。查回来的数，跟你这条街没关系。" }, { text: "我能不能赚到钱", why: "它不知道你的房租，也不知道你的手艺。" }, { text: "一公里内有几家，卖多少钱，几点关门", why: "查得到，你也能走过去核对。", right: true }] },
    { question: "三份资料说的都一样，可以放心了吗？", options: [{ text: "可以，都三份了", why: "它们可能抄的是同一篇。" }, { text: "看看它们是不是都引了同一个来源", why: "三份抄一份，还是只有一份。", right: true }, { text: "再找三份", why: "要是都抄自一处，找三十份也一样。" }] },
  ],
  enough: { title: "什么时候一个就够", text: "只想弄懂一个词，普通搜索问一次就够。要写进报告，或者拿去说服别人，就从头走一遍。" },
  steps: [
    { title: "写下你要决定什么", tool: "一张纸就行", why: "知道查完要干什么，才知道查到哪里可以停。", check: "查到什么，会让你改主意？" },
    { title: "让它先列问题，别急着查", tool: "用你平时聊天的 AI", why: "问题列对了，后面查的才有用。", check: "每个问题，都有人能给出明确的回答吗？", prompt: "我要做一个决定：【例如：要不要在这条街开一家咖啡店】\n什么样的答案会让我改主意：【例如：一公里内已经有五家，而且都不满座】\n\n先别查资料。请这样做：\n1. 用自己的话复述一遍我要决定什么。有拿不准的名字或型号，先问我。\n2. 列出不超过 6 个要查清的问题，每个都要能查到明确的答案。\n3. 每个问题写上：去哪里查最可靠，哪里说的要打折听。\n4. 哪些靠上网查不到，得我自己去问或者去看？" },
    { title: "开始查", tool: "用选出来的那一款", why: "要求它把查到的和猜的分开写，后面才好核对。", check: "有没有哪句话，它没标是哪一种？", prompt: "请查清下面这些问题，只看【2025 年以后】的资料。\n\n问题：\n【粘贴上一步的问题】\n\n写法：\n- 每条结论后面写：谁说的、哪天说的、链接。\n- 每句话标上一种：【原文】【综合】【推测】。\n- 几份资料说法不一样，都列出来，不要替我选。\n- 没查到的单独列一段，不要用相近的数字代替。" },
    { title: "让它把链接点一遍", tool: "还是这一款", why: "上面那份检查里，多这一步，打不开的链接几乎没有了。", check: "点开三个，网页真的在吗？", prompt: "把你刚才给的每个链接都重新打开一次，做成一张表：\n\n- 打得开吗？\n- 网页标题是什么？\n- 我引用的那句话，原文是怎么写的？照抄一句。\n- 原文写的日期是哪天？\n\n打不开的、原文里找不到那句话的，从报告里删掉，并告诉我删了哪几条。" },
    { title: "最要紧的三条，自己读原文", tool: "你自己", why: "会让你改主意的那几条，值得花十分钟。", check: "原文真是这么说的吗？是哪一年说的？" },
  ],
  rescues: [
    { problem: "链接打不开", fix: "让它给出标题和作者，你自己去搜。搜不到，这一条就删。" },
    { problem: "它查错了对象", fix: "把全名、年份、官网地址一起给它，让它先复述一遍再查。" },
    { problem: "看了两万字，还是不知道怎么办", fix: "回到第一步。把你要决定的事贴给它，只留跟这件事有关的。" },
    { problem: "查来的都是国外的情况", fix: "写明只看中文资料、只看今年，单独再查一遍。" },
  ],
  earn: {
    title: "会了以后，替人查", who: "没空查、又怕查错的人：准备开店的、要挑供应商的小公司、想给爸妈选养老院的子女。",
    offers: [
      { name: "一页纸比较", gives: "三到五个选择，每条有出处，最后写明哪些没查到", price: "按题报价，先收定金" },
      { name: "每周一封小报", gives: "只盯一个行业，五条变化，每条说清跟他有什么关系", price: "按月收，先试两期" },
      { name: "见面前的功课", gives: "对方是谁、最近做了什么、可以问的五个问题", price: "按份报价" },
    ],
    first: ["挑一件你自己正要决定的事，先给自己做一页。", "发给两个也在纠结这件事的人，问哪一条他们没想到。", "有人说“能不能也帮我查一个”，再开始收钱。"],
    never: [{ text: "别替人查别人的住址、电话和行踪。" }, { text: "别把猜的写成查到的。没查到，就写没查到。" }, { text: "看病、打官司、买股票，只整理资料，不出主意。" }],
  },
  evidence: [
    { id: "hku", name: "香港大学团队：六款深度研究", grade: "open", url: "https://arxiv.org/abs/2601.22984", testedAt: "2026-01-30", kind: "external", how: "100 道容易出错的题，连它中间怎么查的都一步步检查", limit: "题目是特意挑的难题；快一年前的版本，没测 Kimi 和豆包；预印本" },
    { id: "penn", name: "宾大研究者：五万个链接打得开吗", grade: "open", url: "https://arxiv.org/abs/2604.03173", testedAt: "2026-04-03", kind: "external", how: "100 道题、53,090 个链接，逐个点开，再去网页存档里查它存在过没有", limit: "都是旧模型，以英文题为主，没测国产的" },
    { id: "budui", name: "不二小段：三家深度研究同题", grade: "solo", url: "https://cloud.tencent.com/developer/article/2652153", testedAt: "2025-06-29", kind: "external", how: "买车、找冷门电影、写报告，各出一道题", limit: "一个人测的，当时 Kimi 还在内测；一年半前的版本" },
    { id: "notebook", name: "Google：Gemini Notebook 帮助", url: "https://support.google.com/gemininotebook/answer/16164461?hl=zh-Hans", testedAt: "2026-12-13", kind: "official", how: "当天打开看的官方说明", limit: "厂商自己的说法，没找到独立测评" },
    { id: "qianwen", name: "IT之家：千问深度研究升级", url: "https://www.ithome.com/0/936/397.htm", testedAt: "2026-04-07", kind: "official", how: "媒体转述千问公众号的公告", limit: "八个月前的公告，现在还免不免费，打开看一眼" },
  ],
  next: ["cited-brief", "product-compare", "bookmark-kit"],
};
