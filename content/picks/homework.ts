import type { ScenePick } from "../../src/lib/picks.ts";

export const HOMEWORK: ScenePick = {
  slug: "homework", line: "work", want: "我要", title: "陪孩子学习", short: "陪孩子学", ask: "辅导孩子功课，用哪个 AI？",
  lead: "它会讲题。讲得太快、直接给答案，孩子反而学不会。",
  chooseTitle: "你遇到的是哪一种？", checkedAt: "2026-12-27",
  keywords: ["孩子", "作业", "辅导", "数学题", "小学", "初中", "高中", "错题", "家长", "拍照搜题", "作文批改", "功课", "奥数", "英语作文", "练习题", "背单词"],
  conditions: [
    { id: "photo", label: "拍一道题，让它讲怎么做", pick: "千问", because: "拍照问作业这一项，国内有好几款分不出高下，它是其中之一。", unless: "题里的图很复杂。先把图里的条件用字打出来，再让它讲。", strength: "blind", evidence: [], blind: { test: "homework", pool: "home" } },
    { id: "maths", label: "初高中的数学大题", pick: "智谱清言", because: "数学这一项，国内好几款都在第一梯队，它是其中之一。", unless: "它算出来的和书后答案不一样。以书为准，让它找自己错在哪一步。", strength: "blind", evidence: [], blind: { test: "maths", pool: "home" } },
    { id: "away", label: "能用国外的", pick: "Claude", because: "拍照问作业，国内外放在一起比，它在第一梯队，和它分不出高下的还有好几款。", unless: "孩子自己用。它的条款对年龄有要求，先看清楚。", strength: "blind", evidence: [], blind: { test: "homework", pool: "all" } },
    { id: "safe", label: "怕它说出不该说的", pick: "豆包", because: "香港大学测了二十八款会看图的模型，“安全与责任”这一项它分最高。", unless: "孩子一个人聊很久。再安全的，也要大人时不时看一眼。", strength: "one", evidence: ["hkui"] },
    { id: "primary", label: "孩子还在上小学", pick: null, instead: "大人坐在旁边一起用", because: "教育部教指委的指南写明：小学阶段禁止学生独自使用开放式内容生成功能。", unless: "孩子上了初中，可以慢慢放手，先从只问思路开始。", strength: "official", evidence: ["moe"] },
    { id: "alone", label: "想让孩子自己用", pick: null, instead: "先设成只给提示", because: "近千名高中生的实验：能直接问答案的那组，练习时成绩涨了，撤掉以后考试反而比没用过的低 17%。只给提示的那组，这个坏处基本没了。", unless: "只是查单词、查年份。直接问就行。", strength: "study", evidence: ["bastani"] },
    { id: "essay", label: "要改作文", pick: null, instead: "让它只问，不动笔", because: "改好的句子是它的。让它问三个问题，孩子自己答出来的，才会留在脑子里。", unless: "只查错别字和标点。让它标出来，孩子自己改。", strength: "own", evidence: [] },
  ],
  proof: {
    title: "用了 AI，成绩会变好吗？", tiles: [
      { big: "+48%", text: "练习的时候，能直接问的那组高了这么多", detail: "近千名高中生，练的是数学，用的是 GPT-4。", evidence: "bastani" },
      { big: "−17%", text: "撤掉 AI 去考试，同一组反而低了这么多", detail: "和从头到尾没用过的同学比。", evidence: "bastani" },
      { big: "+127%", text: "只给提示、不给答案的那组，练习时高了这么多", detail: "撤掉以后，成绩没有明显往下掉。", evidence: "bastani" },
    ],
    verdict: "练习做得顺，不等于学会了。要紧的是那一下“我自己想出来的”，别让它替孩子想。",
  },
  ideas: [
    { title: "只要下一步，不要答案", text: "先把规矩写给它，再让孩子问。", bad: "这道题怎么做？", good: "我卡在第二步，只提示我下一步想什么，不要算给我看", evidence: ["bastani"] },
    { title: "让孩子讲给它听", text: "讲得出来，才是真会。让 AI 当那个听不懂的同学。", bad: "你听懂了吗？", good: "你来当我的同学，我讲给你听。哪里没讲清楚，你就问我", evidence: [] },
    { title: "错题只留一种错", text: "是没看清题、公式记混，还是算错了？同一种错放在一起，练三道就够。", evidence: [] },
  ],
  drills: [
    { question: "孩子拿着 AI 的答案来对，三道都一样，他说会了。你怎么知道他真会？", options: [{ text: "答案对了，就是会了", why: "对的是 AI 的答案，不一定是他的。" }, { text: "合上手机，换两个数让他再做一道", why: "换了数还做得出来，才是他自己的。", right: true }, { text: "让 AI 再讲一遍", why: "听三遍，也还是听。" }] },
    { question: "AI 算出来是 12，书后答案是 18。先信谁？", options: [{ text: "信书，再让 AI 找自己错在哪一步", why: "书错的时候少。找错的过程，孩子也学到了。", right: true }, { text: "信 AI，它会算", why: "它算错的时候，口气和算对时一模一样。" }, { text: "取个平均", why: "数学题没有平均的答案。" }] },
    { question: "四年级的作文《我的外婆》，孩子写了三行就写不下去了。", options: [{ text: "让 AI 写一篇给他参考", why: "参考着参考着，就成了抄。" }, { text: "让 AI 问他：外婆的手摸起来是什么感觉？", why: "一个问题，能带出他自己的半页纸。", right: true }, { text: "让 AI 续写", why: "续出来的外婆，不是他的外婆。" }] },
  ],
  enough: { title: "什么时候一个就够", text: "平时讲题，手上那款就够。大考前理错题，再换一家把题重做一遍，两边答案对得上才放心。" },
  steps: [
    { title: "先立规矩", tool: "你和孩子一起", why: "先自己想五分钟，再问。问的是思路，不是答案。", check: "规矩是他自己也同意的吗？" },
    { title: "把规矩写给 AI", tool: "用选出来的那一款", why: "写清楚只给提示，它就真的会忍住。", check: "故意问它“答案是多少”，它给了吗？", prompt: "你来陪一个【初一】的孩子做【数学】作业。请一直守住下面的规矩：\n\n1. 先问他：题目在问什么？你想到了哪一步？\n2. 每次只给一个提示，等他回答，再给下一个。\n3. 不说最后的答案，也不把整道题算完。他说“直接告诉我”，也不说。\n4. 他做对了，让他用自己的话讲一遍为什么。\n5. 用这个年纪听得懂的话，一次不超过三句。\n6. 你自己拿不准的，就说拿不准，让他去问老师。\n\n题目：\n【拍照或粘贴】" },
    { title: "收成错题", tool: "还是这一款", why: "把同一种错放在一起，下次就知道练什么。", check: "这种错，上个月也有过吗？", prompt: "下面是这周做错的题，还有孩子当时写的过程。\n\n1. 每道题说一句：错在没看清题、概念没懂、公式记混，还是算错了。根据他写的过程来判断，看不出来就说看不出来。\n2. 哪一种错最多？\n3. 就这一种，出三道新题，由易到难。先别给答案。\n4. 给家长一句话：这周陪他练什么，十分钟就够。\n\n错题和过程：\n【粘贴】" },
    { title: "让孩子讲给你听", tool: "你和孩子", why: "你听不懂没关系。他讲得出来，就是学会了。", check: "不看手机，他能从头讲到尾吗？" },
  ],
  rescues: [
    { problem: "它忍不住，还是把答案说了", fix: "把那句规矩单独再发一遍：只给下一步的提示。还不行，就开一个新的对话。" },
    { problem: "讲的方法，学校没教过", fix: "告诉它：只用【初一上学期】学过的方法。最好把课本那一页也拍给它。" },
    { problem: "图里的角度、线段认错了", fix: "把条件用字写一遍：三角形 ABC，角 A 是 40 度，AB 等于 AC。" },
    { problem: "孩子聊着聊着，就聊到别处去了", fix: "把手机放在客厅，约好二十分钟。做完一起关掉。" },
  ],
  earn: {
    title: "会了以后，帮别的家长省点力", who: "下班已经八点、还要陪写作业的爸妈，和带孙辈的老人。",
    offers: [
      { name: "一份错题整理", gives: "一个月的错题按错法分好，每种配三道题", price: "按份报价" },
      { name: "一页陪读说明", gives: "怎么设规矩、怎么问、哪些话别说，写给老人也看得懂", price: "按份报价" },
      { name: "家长小聚", gives: "六个家庭，一个半小时，每家带一道真题来练", price: "按家庭收" },
    ],
    first: ["先和自己的孩子用两周，记下哪句话管用。", "把那张规矩分享给两位同班家长，问他们家灵不灵。", "有人请你帮忙理错题，再谈怎么收。"],
    never: [{ text: "没有办学资质，别开学科补习班。" }, { text: "别把孩子的名字、学校、照片传给 AI。" }, { text: "别答应能提多少分。" }],
  },
  evidence: [
    { id: "bastani", name: "Bastani 等人：高中生用 AI 练数学", grade: "open", url: "https://doi.org/10.1073/pnas.2422633122", testedAt: "2025-07-01", kind: "study", how: "近千名高中生分三组：直接问、只给提示、不用 AI。练完再一起考试", limit: "国外的高中，用的是 GPT-4；考的是刚练过的内容，没看更久以后" },
    { id: "hkui", name: "香港大学：二十八款模型看图", grade: "open", url: "https://hkubs.hku.hk/aimodelrankings/report/multimodal-image-understanding-2026.pdf", testedAt: "2026-06-29", kind: "external", how: "三百多道原创题，看认不认得出、想不想得通、说得合不合适。豆包 Seed 1.6 在安全这一项得了 6.29 分", limit: "收的是今年一月以前的版本；没有专门考孩子用的时候" },
    { id: "moe", name: "教育部教指委：中小学生用生成式 AI 指南", url: "https://www.eol.cn/zhengce/wenjian/202505/t20250512_2667831.shtml", testedAt: "2025-05-12", kind: "official", how: "指南全文，分小学、初中、高中写了能怎么用。这里链接的是教育在线的转载", limit: "这是指南，学校可能有更细的规定" },
  ],
  next: ["study-kit", "study-tutorial"],
};
