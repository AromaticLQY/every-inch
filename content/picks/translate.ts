import type { ScenePick } from "../../src/lib/picks.ts";

export const TRANSLATE: ScenePick = {
  slug: "translate", line: "work", want: "我要", title: "翻译一份材料", short: "做翻译", ask: "翻译文件，用哪个 AI？",
  lead: "英文翻成中文，大模型已经比老式翻译软件好一截。人名、数字和行话，还得你来对。",
  chooseTitle: "你要翻的是什么？", checkedAt: "2026-12-27",
  keywords: ["翻译", "英文", "英语", "外语", "双语", "中译英", "英译中", "论文翻译", "字幕", "本地化"],
  conditions: [
    { id: "best", label: "英文翻中文，越准越好", pick: "Gemini", because: "今年的机器翻译大赛请人来打分，46 个系统里，能直接用到的数 Gemini 3.1 Pro 最高，79.3 分。", unless: "用不了海外产品。看下一条。", strength: "one", evidence: ["wmt"] },
    { id: "home", label: "国内直接能用的", pick: "DeepSeek", because: "同一场比赛，它的 V4 Pro 得了 75.3 分，和 GPT-5.5 分不出高下，比谷歌翻译高 6 分。", unless: "译文要很有文采。准和好读是两回事，再请人顺一遍。", strength: "one", evidence: ["wmt"] },
    { id: "gist", label: "只想看懂大意", pick: null, instead: "浏览器自带的翻译就够", because: "谷歌翻译在这场比赛里是 69.2 分，离最好的差十分。看个大概，用不着一段一段贴。", unless: "看的是合同、说明书、药品单子。差一个“不”字，意思就反了。", strength: "one", evidence: ["wmt"] },
    { id: "out", label: "中文翻成英文，要发出去", pick: null, instead: "翻完再让它翻回来", because: "没找到今年中文翻英文的公开测评。让另一款把译文翻回中文，跟原文一对，漏了什么马上看得见。", unless: "要印出来、要给客户看。请一位母语的人读一遍。", strength: "own", evidence: ["wmt"] },
    { id: "layout", label: "整份 PDF，排版要保留", pick: null, instead: "用 PDFMathTranslate", because: "这是个免费开源的工具，专门翻论文，公式、图表和目录都留在原来的位置。翻译用哪家的模型，可以自己选。", unless: "只有两三页。直接贴给 AI 更快。", strength: "official", evidence: ["pdf2zh"] },
    { id: "terms", label: "行话很多", pick: "手上的聊天 AI", because: "先让它从原文里把行话挑出来，列成表，你定好每个词怎么说，再开始翻。做这一步，用哪款都行。", unless: "公司已经有一份词表。直接贴给它。", strength: "own", evidence: [] },
    { id: "stamp", label: "要盖章、要交给官方", pick: null, instead: "找有资质的翻译", because: "签证、学历、法院要的译件，一般得有翻译机构盖章。AI 翻得再好，也盖不了章。", unless: "对方写明了可以自己翻。", strength: "own", evidence: [] },
  ],
  proof: {
    title: "大模型比老式翻译软件，好多少？", tiles: [
      { big: "79.3", text: "Gemini 3.1 Pro 的得分，常见产品里最高", detail: "满分 100，英文翻简体中文，人来打分。", evidence: "wmt" },
      { big: "69.2", text: "谷歌翻译的得分", detail: "差十分。看大意够用，拿去发表就不够了。", evidence: "wmt" },
      { big: "79.5", text: "排第一的是大学做的参赛系统，平时用不上", detail: "只比 Gemini 高 0.2 分。", evidence: "wmt" },
    ],
    verdict: "英文翻中文，几款大模型都能用。真正拉开差距的，是你有没有先给它词表，翻完有没有对一遍数字。",
  },
  ideas: [
    { title: "先说给谁看", text: "同一句话，给老板看和给孩子看，译法差很多。", bad: "翻译成中文", good: "翻成中文，给没学过医的家属看，专门的词后面加一句解释", evidence: [] },
    { title: "先定词，再翻文", text: "十页里同一个词翻出三种说法，读的人会以为是三样东西。", bad: "注意术语统一", good: "先列出 20 个反复出现的词，每个给两种译法让我挑，挑好再翻", evidence: [] },
    { title: "让它把拿不准的标出来", text: "它不会主动告诉你哪里是猜的。你问了，它才说。", bad: "请准确翻译", good: "拿不准的地方标上【？】，在最后说明你犹豫的是什么", evidence: [] },
  ],
  drills: [
    { question: "说明书里的 “Do not exceed two tablets”，译成了“建议服用两片”。问题在哪？", options: [{ text: "没问题，意思差不多", why: "原文是不能超过两片，译文变成了应该吃两片。" }, { text: "“不要超过”没有了", why: "关系到身体的句子，一个字都不能松。", right: true }, { text: "应该写成“二片”", why: "写法是小事，意思反了才是大事。" }] },
    { question: "英文邮件要发给客户，你英文一般。怎么放心一点？", options: [{ text: "让另一款 AI 翻回中文，对着原文看", why: "意思对不对，用你看得懂的语言来查。", right: true }, { text: "让它写得地道一点", why: "越地道，你越看不出它改了什么。" }, { text: "多用几个高级词", why: "对方要的是看懂，不是词汇量。" }] },
    { question: "一篇三万字的报告，要一次翻完吗？", options: [{ text: "一次全贴进去", why: "后半段容易漏句、变短，你还不容易发现。" }, { text: "按章节翻，每章翻完数一数段落", why: "段数对得上，就没有整段丢掉的。", right: true }, { text: "先让它总结，再翻总结", why: "翻的就不是原来那篇了。" }] },
  ],
  enough: { title: "什么时候一个就够", text: "看资料、回邮件，一款就够。要印出来、要发表，翻的和查的换两家，最后请人读一遍。" },
  steps: [
    { title: "先定词表", tool: "用你平时聊天的 AI", why: "词定下来，后面就不会一个东西三个名字。", check: "这张表给同行看一眼，他点头吗？", prompt: "下面是要翻译的材料。先别翻，帮我做一张词表。\n\n1. 挑出反复出现的专门说法、人名、公司名、产品名，最多 30 个。\n2. 每个给两种译法，说说差别在哪。人名和公司名，有通用译法就用通用的，没有就保留原文。\n3. 缩写写出全称。\n4. 标出你拿不准的。\n\n谁会看：【公司里没有技术背景的同事】\n\n材料：\n【粘贴】" },
    { title: "一章一章翻", tool: "用选出来的那一款", why: "一次给一章，不容易漏，也方便回头改。", check: "段数和原文一样多吗？", prompt: "按下面的词表，把这一章翻成中文。\n\n给谁看：【公司里没有技术背景的同事】\n\n规矩：\n- 一段对一段，不合并，不省略，不加原文没有的话。\n- 数字、单位、日期照抄。\n- 句子按中文的习惯来断，别留一口气念不完的长句。\n- 拿不准的地方标上【？】，在最后写出你犹豫的是什么。\n\n词表：\n【粘贴】\n\n原文：\n【粘贴一章】" },
    { title: "换一款来对", tool: "换另一个 AI", why: "翻的那款看不出自己漏了什么。", check: "它指出的每一处，自己看过原文了吗？", prompt: "左边是原文，右边是译文。只查错，不要重翻。\n\n1. 漏掉的句子、多出来的话。\n2. 数字、单位、日期、人名，对不上的。\n3. “不、除非、至少、最多”这类词，意思有没有变。\n4. 同一个词前后翻得不一样的。\n\n每条写出原文、译文、该怎么改。没有问题就说没有。\n\n原文：\n【粘贴】\n\n译文：\n【粘贴】" },
    { title: "盖住原文，念一遍", tool: "你自己", why: "念着绊嘴的地方，多半还留着外语的骨头。", check: "没看过原文的人，读得懂吗？" },
  ],
  rescues: [
    { problem: "后半段越翻越短", fix: "把那一章单独再翻一遍，写明原文有几段，译文也要几段。" },
    { problem: "人名翻得五花八门", fix: "回到词表，把定好的写法贴在最前面，说一个字都不要改。" },
    { problem: "读着像机器翻的", fix: "给它一段你喜欢的中文，说照这个节奏来，长句拆短。" },
    { problem: "PDF 贴出来全是断行", fix: "先让它把断开的行接起来，一个字都不改，再开始翻。" },
  ],
  earn: {
    title: "会了以后，接一点翻译的活", who: "偶尔要用外语、又不值得长期请人的：开网店的、写论文的学生、要看国外说明书的小工厂。",
    offers: [
      { name: "说明书翻译", gives: "一段对一段，附词表，标出拿不准的地方", price: "按页报价" },
      { name: "商品介绍改写", gives: "翻成外文，再翻回来给他核对", price: "按件报价" },
      { name: "行业词表", gives: "一百个常用词，两种译法和用在哪", price: "按份报价" },
    ],
    first: ["找一份你看得懂的英文说明书，从头翻一遍。", "请一个懂这行的人挑错，把错记进词表。", "说清楚用了 AI、怎么核对的，再报价。"],
    never: [{ text: "药品、病历、法律文件，没有专业的人把关，别接。" }, { text: "别把客户没公开的文件，贴进没问过他的工具里。" }, { text: "用了 AI 就说用了，别按纯人工收钱。" }],
  },
  evidence: [
    { id: "wmt", name: "WMT26：今年的机器翻译大赛", grade: "open", url: "https://aclanthology.org/2026.wmt-main.48/", testedAt: "2026-10-28", kind: "external", how: "46 个系统翻同样的英文文章，请人看完整篇再打分。这里用的是英文翻简体中文那一组", limit: "题目特意挑了难翻的，每组只有几十篇；没有中文翻英文；千问参赛的是 27b 的小模型，不是它最强的" },
    { id: "pdf2zh", name: "PDFMathTranslate：项目说明", url: "https://github.com/PDFMathTranslate/PDFMathTranslate", testedAt: "2026-12-27", kind: "official", how: "当天看的中文说明，写着保留公式、图表、目录和注释", limit: "项目自己的说法；要会装，或者用它的网页版试" },
  ],
  next: ["cited-brief", "product-listing"],
};
