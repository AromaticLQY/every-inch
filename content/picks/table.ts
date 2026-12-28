import type { ScenePick } from "../../src/lib/picks.ts";

export const TABLE: ScenePick = {
  slug: "table", line: "work", want: "我要", title: "从表格里看出结论", short: "看表格", ask: "做表格、看数据，用哪个 AI？",
  lead: "它写公式不错，算数会错，透视表别指望。先说你手上是什么活。",
  chooseTitle: "你手上是什么活？", checkedAt: "2026-12-13",
  keywords: ["表格", "excel", "数据", "公式", "透视表", "报表", "csv", "统计", "图表", "流水", "workbuddy", "数据分析"],
  conditions: [
    { id: "several", label: "手上有好几张表", pick: "Kimi Work", because: "八款国产办公工具一起测，看数据这一项它第一，88 分。垫底的那款只有 16 分。", unless: "还要顺手写成文档。同一份测评里，做文档最好的是豆包工作。", strength: "one", evidence: ["superclue"] },
    { id: "report", label: "还要写成一份报告", pick: "豆包工作", because: "同一份测评里它总分第一，做文档也第一。看数据排第三，81.5 分。", unless: "计算很绕。先让 Kimi Work 算，再交给它写。", strength: "one", evidence: ["superclue"] },
    { id: "trial", label: "先不想花钱", pick: "WorkBuddy", because: "看数据它排第二，86 分。官网写着体验版每月 500 积分，眼下免费。", unless: "活很多。500 积分够做几张表，官网没说，先拿一张小的试。", strength: "one", evidence: ["superclue", "workbuddy"] },
    { id: "live", label: "结果要跟着数据变", pick: null, instead: "让它写公式", because: "有人试了五款，Excel 和谷歌表格里的 AI 给的大多是写死的数。原数据改了，结果还是旧的。", unless: "只看这一次。那直接要结果也行。", strength: "one", evidence: ["rows"] },
    { id: "pivot", label: "要做数据透视表", pick: null, instead: "自己动手拖", because: "微软的研究人员试了六个模型，做透视表最好的只拿到 10 分，写公式能到 65 分。满分都是 100。", unless: "你不会拖。让它一步步教你点哪里，别让它替你做。", strength: "one", evidence: ["wtm"] },
    { id: "model", label: "要搭财务模型", pick: "ChatGPT", because: "有个榜单专测这件事，12 月 12 日更新，它的新模型排第一，78 分。Claude 只差不到 1 分。", unless: "要直接拿去做决定。第一名也有两成多没做对，得有懂行的人查。两款都是海外产品。", strength: "one", evidence: ["vals"] },
    { id: "monthly", label: "每个月都要做一遍", pick: null, instead: "让它写个小脚本", because: "做一次用聊天，重复做用脚本。同一张表、同一段代码，每次结果都一样。", unless: "表头每个月都在变。先把表头定下来。", strength: "own", evidence: [] },
    { id: "private", local: true, label: "里面有客户电话和工资", pick: null, instead: "先删掉那几列", because: "算合计、看趋势，用不上名字和电话。换成编号再给它。", unless: "公司有批准过的工具，那就用那一个。", strength: "own", evidence: [] },
  ],
  proof: {
    title: "表格里，哪些活能放心给它？", tiles: [
      { big: "65 分", text: "写公式，六个模型里最好的成绩", detail: "满分 100。能帮上大忙，但每一条都还得你看一眼。", evidence: "wtm" },
      { big: "10 分", text: "做透视表，六个模型里最好的成绩", detail: "还是那 150 道题。有个模型一分没拿到。", evidence: "wtm" },
      { big: "8%", text: "Excel 里的 AI 给的结果，只有这么多会跟着数据变", detail: "53 个问题，每个问三遍。剩下的都是写死的数。", evidence: "rows" },
    ],
    verdict: "所以，跟它要公式，别要现成的数。公式留在表里，你点开就能查。",
  },
  ideas: [
    { title: "要公式，别要数", text: "一个数你没法查，一条公式你点开就看见它加了哪几格。", bad: "8 月比 7 月多了 12.4%", good: "在 C9 写上 =B9/B8-1", evidence: ["rows"] },
    { title: "问得具体，它才算得对", text: "微软那份研究也说，话说得清不清楚，对结果影响很大。", bad: "帮我分析一下这张表", good: "退货最多的三样东西，各占全部退货的几成？", evidence: ["wtm"] },
    { title: "先对总数，再听结论", text: "让它先报有几行、合计多少。跟你自己拉的对不上，后面说得再好也别听。", evidence: [] },
  ],
  drills: [
    { question: "AI 说：“华东卖得最好，因为投了广告。”表里只有销售额。留哪一半？", options: [{ text: "整句都留", why: "表里没有广告这一列，后半句是它猜的。" }, { text: "只留“华东卖得最好”", why: "这半句表里查得到。原因要另外去问。", right: true }, { text: "改成“可能因为投了广告”", why: "加个“可能”，猜的还是猜的。" }] },
    { question: "五家店的客单价，它加起来除以 5，说这是全店平均。对吗？", options: [{ text: "对，平均就是这么算", why: "大店一天三百单，小店三十单，不能一家算一份。" }, { text: "不对，要用总金额除以总单数", why: "客单价就是钱除以单数。先加总，再相除。", right: true }, { text: "不对，要去掉最高和最低", why: "这是另一种算法，大店小店不一样大的问题还在。" }] },
    { question: "去重以后，1,200 行变成了 1,050 行。下一步做什么？", options: [{ text: "直接用，干净多了", why: "你还不知道少掉的 150 行是什么。" }, { text: "再去重一遍，更保险", why: "再来一遍，删错的还是删错了。" }, { text: "让它列出删掉的 150 行，抽 10 行看", why: "看见删了什么，才知道有没有删错。", right: true }] },
  ],
  enough: { title: "什么时候一个就够", text: "一张表、一个问题，用选出来的那一个就够。要给别人看，或者拿它做决定，就从头走一遍。" },
  steps: [
    { title: "把表收拾好", tool: "在 Excel 或 WPS 里", why: "第一行是表头，一行一条记录，合并的格子拆开。表头乱了，它容易读串行。", check: "总共几行、合计多少？自己拉一遍，记在纸上。" },
    { title: "让它先报数", tool: "用选出来的那一款", why: "先确认它真的读完了整张表，再往下问。", check: "行数和合计，跟你纸上的一样吗？", prompt: "我传了一张表。先别分析，只回答这几件事：\n\n1. 一共几行，几列？每一列叫什么？\n2. 【金额】这一列合计是多少？\n3. 最后一行写的是什么？照抄给我。\n4. 有没有空格子、重复的行、看着不对劲的数？列出在第几行。\n\n不要改动任何数据。" },
    { title: "问一个问题", tool: "还是这一款", why: "一次问一件事，错在哪里一眼就看得出来。", check: "把公式贴进表里，算出来一样吗？", prompt: "我想知道：【一个具体的问题，例如：哪三样东西退货最多，各占几成？】\n\n请按这个顺序回答：\n1. 一句话的答案。\n2. 用到哪几列、哪些行。\n3. 能直接贴进 Excel 的公式，写明贴在哪一格。\n4. 表里看不出来的，写“表里没有”，不要猜原因。" },
    { title: "让另一个 AI 来挑错", tool: "换一款", why: "让算的那个自己查，它容易说自己没错。", check: "它挑出来的每一条，你都回表里看过了吗？", prompt: "下面是别人从一张表里得出的结论，后面是原表。请只挑错，不要重写。\n\n1. 每个数字都重新算一遍，列出对不上的。\n2. 哪句话是表里看得出来的，哪句话是猜的？\n3. 平均数和百分比，算的时候除的是哪个数？除得对不对？\n\n结论：\n【粘贴】\n\n原表：\n【粘贴】" },
    { title: "最要紧的数，自己算一遍", tool: "回到 Excel 或 WPS", why: "决定靠哪个数，就亲手拉一遍哪个数。", check: "有人问“这个数怎么来的”，你能指给他看吗？" },
  ],
  rescues: [
    { problem: "行数对不上", fix: "找找有没有空行和合并的格子。收拾好，另存成 CSV 再传一次。" },
    { problem: "它说读完了，其实只看了开头", fix: "问它最后一行写的是什么。答不上来，就拆成几份给它。" },
    { problem: "问两次，两个答案", fix: "别再问了。让它把算法写成公式，放进表里算。" },
    { problem: "图很漂亮，看不出要说什么", fix: "把结论写成图的标题，图里只留跟它有关的那几根。" },
  ],
  earn: {
    title: "会了以后，替人看数", who: "有数、没人看的人：开了两三家店的老板、自己管账的网店、每月要交报表的小团队。",
    offers: [
      { name: "每月一页经营小结", gives: "三个数、一张图、一件下个月该改的事", price: "按月收，写明几号交" },
      { name: "把乱表理顺", gives: "定好表头，去掉重复，附一份删了哪些行的清单", price: "看过样表再报价" },
      { name: "做一张会自己算的表", gives: "流水填进去，结果就出来，再当面讲十分钟", price: "按张报价" },
    ],
    first: ["找一个开店的熟人，要一份抹掉姓名和电话的流水。", "给他一页纸，问他哪句话有用。", "下个月他还想要，再开始收钱。"],
    never: [{ text: "别顺手接记账和报税。出了错，不是改张表就能解决的。" }, { text: "客户的数据别拿去当样品。要展示就自己编一份，写明是编的。" }, { text: "别替他决定关哪家店。你给数，他来定。" }],
  },
  evidence: [
    { id: "superclue", name: "SuperCLUE：八款国产办公工具", grade: "closed", url: "https://news.mydrivers.com/1/1163/1163338.htm", testedAt: "2026-11-05", kind: "external", how: "13 项任务，看 Word、PPT、Excel 和图表做得完不完整", limit: "我们只看到快科技转的通稿；题目没公开，每项只公布了前三名" },
    { id: "wtm", name: "微软研究人员：六个模型做表格", grade: "open", url: "https://arxiv.org/abs/2608.07873", testedAt: "2026-08-08", kind: "external", how: "拿真实的表格倒推出 150 道题，分公式、图、标颜色和透视表四类打分", limit: "测的是模型接上作者自己写的工具，不是你买到的成品；模型比现在的旧，也没说中文表格怎么样" },
    { id: "rows", name: "Rows：五款表格 AI", grade: "solo", url: "https://rows.com/blog/post/ai-spreadsheet-benchmark", testedAt: "2025-09-12", kind: "external", how: "53 个问题各问三遍，看答对多少、结果会不会跟着数据变", limit: "测的人自己卖表格软件，还把自己排在第一；一年多以前测的" },
    { id: "vals", name: "Vals AI：搭财务模型", grade: "open", url: "https://www.vals.ai/benchmarks/emb-v1-1", testedAt: "2026-12-12", kind: "external", how: "照着投行新人的活出题，给一堆材料，让它搭出一份 Excel 模型", limit: "英文题，由另一个 AI 按评分表打分；前几名差得很少，别太当真" },
    { id: "workbuddy", name: "WorkBuddy 价格页", url: "https://www.workbuddy.cn/pricing/", testedAt: "2026-12-13", kind: "official", how: "当天打开看的：体验版限时免费，标准版月付 99 元，连续包月 70 元", limit: "写的是“限时”，随时会变" },
  ],
  next: ["csv-clean", "data-brief", "product-compare"],
};
