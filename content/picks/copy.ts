import type { ScenePick } from "../../src/lib/picks.ts";

export const COPY: ScenePick = {
  slug: "copy", line: "work", want: "我要", title: "写一篇文案", short: "写文案", ask: "写文案，用哪个 AI？",
  lead: "换个地方发，答案就变。先说写给谁看。",
  chooseTitle: "写给谁看？", checkedAt: "2026-12-13",
  keywords: ["文案", "写作", "小红书", "公众号", "朋友圈", "知乎", "种草", "软文", "周报", "广告", "商品描述", "推文", "deepseek", "邮件", "演讲稿", "发言稿", "祝福语", "情书", "去AI味"],
  conditions: [
    { id: "social", label: "发小红书或朋友圈", pick: "豆包", because: "同一道防晒霜的题，四款里只有它拿了五颗星，写得最像人在说话。", unless: "它会替你编经历。那篇样稿里的“用空了一支”就是编的，没用过就删掉。", strength: "one", evidence: ["aibang"] },
    { id: "long", label: "发公众号长文", pick: "Claude", because: "六款写同一篇博客，它的口语、句式和“我”的视角都最高，总分 54，满分 70。", unless: "用不了海外产品。同一份测评的第二名是 Kimi，47 分。", strength: "one", evidence: ["poju"] },
    { id: "office", label: "是周报和通知", pick: "千问", because: "两份测评都说它最适合写正式的东西，格式最整齐。", unless: "要发到社交平台。还是这两份测评，都说它读着像说明书。", strength: "two", evidence: ["aibang", "poju"] },
    { id: "argue", label: "发知乎，讲道理", pick: "DeepSeek", because: "论证最清楚，知乎这一项它拿了五颗星。", unless: "想写得轻松。测的人说，它写小红书像在做实验报告。", strength: "one", evidence: ["aibang"] },
    { id: "source", label: "得先查资料再写", pick: "Kimi", because: "先传几篇参考资料给它，写出来内容最扎实，出处也跟得上。", unless: "数字还是要你自己点开出处看一眼。", strength: "one", evidence: ["aibang"] },
    { id: "polish", label: "写好了，只想改顺", pick: null, instead: "只许它改，不许加", because: "214 个人看帖子，分不出哪篇被 AI 改过，信任也没变。要小心的是它顺手加的新内容：没有根据，读的人反而更信。", unless: "你还没想好写什么。那就让它提问，你来答。", strength: "own", evidence: ["linkedin"] },
    { id: "batch", label: "一次要好多条广告", pick: null, instead: "你定方向，它来铺量", because: "两千多人的实验里，人带着 AI 做广告，每人多做了一半，文字也更好。代价是越写越像。", unless: "图比字要紧。同一个实验里，人和人一起做的图更好。", strength: "own", evidence: ["ads"] },
    { id: "unused", label: "东西我还没用过", pick: null, instead: "先别写体验", because: "它会很自然地替你写出“我用了三个月”。没用过，就写你查到了什么、问了谁。", unless: "写的是产品说明，里面没有“我”。", strength: "own", evidence: [] },
  ],
  clashTitle: "都在测“像不像人”，结果正好相反",
  clashes: [
    { about: "豆包写得像人吗？", good: "a", a: { text: "四款里最像，五颗星", evidence: "aibang" }, b: { text: "六款里排第五，读完没什么记忆点", evidence: "poju" }, advice: "一个考小红书，一个考技术博客。拿你自己的一段开头去试，别看总分。" },
    { about: "短文案，DeepSeek 行不行？", good: "b", a: { text: "像在做实验报告，三颗星", evidence: "aibang" }, b: { text: "最自然，10 分里拿了 9 分", evidence: "dfkai" }, advice: "后一份是二月的旧版本。同一道题让两个都写一遍，十分钟就知道。" },
  ],
  ideas: [
    { title: "先给它真事，再要文案", text: "它没有手，不知道那块肥皂拿着多重。你摸到的、听见的，先写三条给它。", bad: "质感高级，送礼首选", good: "拿在手里像块小石头，洗了两周还没化软", evidence: [] },
    { title: "换成别家也成立，就删掉", text: "把名字换成隔壁那家再念一遍。还说得通，这句就白写了。", bad: "用心做好每一杯", good: "七点开门，头二十杯留给下夜班的人", evidence: [] },
    { title: "先定五个人，再要五条", text: "直接说“来五条”，你会拿到一条的五种说法。先想好五个不同的人，一人写一条。", evidence: ["ads"] },
  ],
  drills: [
    { question: "AI 写了“我用了三个月”，其实你昨天才收到货。怎么办？", options: [{ text: "留着，大家都这么写", why: "这是假的。有人问细节，你答不上来。" }, { text: "改成“昨天刚到，先说第一印象”", why: "真话也有人看，用满三个月还能再写一篇。", right: true }, { text: "改成“用了一段时间”", why: "说得含糊了一点，还是假的。" }] },
    { question: "哪一句只有你写得出来？", options: [{ text: "秋天的第一杯奶茶，暖到心里", why: "换哪家店都成立。" }, { text: "匠心手作，甄选好料", why: "家家都这么说，等于没说。" }, { text: "老板娘记得我不要珍珠，今天没等我开口", why: "有人，有事。换个人就写不出来。", right: true }] },
    { question: "体验分享里放了购买链接，发之前要做什么？", options: [{ text: "在显眼的地方标明“广告”", why: "《互联网广告管理办法》第九条就是这么要求的。", right: true }, { text: "在评论区说一声", why: "规定说的是“显著标明”，藏在评论里不算。" }, { text: "不用管，是真心推荐", why: "真心推荐也一样。带了购买链接，就要标。" }] },
  ],
  enough: { title: "什么时候一个就够", text: "一条朋友圈、一篇短文，用选出来的那一个，来回改三次就行。要花钱投放，或者一次写很多条，就从头走一遍。" },
  steps: [
    { title: "把真事倒出来", tool: "手机备忘录，先别开 AI", why: "你知道而它不知道的，就是这篇文案值钱的地方。", check: "有没有一个数字、一个声音，或者别人说过的一句原话？" },
    { title: "先要三个方向", tool: "用选出来的那一款", why: "方向错了，改一百遍字也没用。", check: "哪一个方向，你会想发给某个具体的人看？", prompt: "我要写一篇文案，先别写正文。\n\n发在哪：【小红书、朋友圈、公众号……】\n写给谁：【一个具体的人，他正在烦什么】\n想让他看完做什么：【收藏、来店里、加微信……】\n我知道的真事：\n【一行一条，亲眼看见的、听见的、数过的】\n\n请给我三个不同的方向。每个方向写：\n1. 第一句话。\n2. 用了我哪几条真事。\n3. 什么样的人会划走。\n\n只能用我给的事实。没有的不要补。" },
    { title: "挑一个，写完整", tool: "还是这一款", why: "只喂真事，再把它爱说的套话先禁掉。", check: "把名字换成别家，还成立的句子删干净了吗？", prompt: "就用第【几】个方向，写完整。\n\n字数：【多少】\n语气：像跟熟人说话。下面是我平时说话的样子，照着学：\n【贴一段你自己发过的话】\n\n不要：\n- 不要写我没说过的体验、数字和评价。\n- 不要用“不仅……更是……”“值得一提”“治愈”“高级感”。\n- 结尾不要喊口号。\n\n写完，把每句话用到的是哪条真事标在后面。标不出来的，删掉。" },
    { title: "让另一个 AI 找假话", tool: "换一款", why: "写的那个看不出自己编了什么。", check: "它圈出来的每一句，你都留了、改了，还是删了？", prompt: "下面是一篇文案，后面是作者手里的真实材料。请只挑问题，不要重写。\n\n1. 哪些话材料里没有？逐句列出来。\n2. 哪些说得比材料更满？例如“很多人”“从来没有”“最”。\n3. 哪一句换成别家也成立？\n\n文案：\n【粘贴】\n\n材料：\n【粘贴】" },
    { title: "念出声，自己改一遍", tool: "不用 AI", why: "念着会绊嘴的地方，就不是你平时说的话。", check: "发给一个熟人，他会不会问“这是你写的吗”？" },
  ],
  rescues: [
    { problem: "一股 AI 味", fix: "删掉第一句，从第二句开始。再把那些谁都能说的形容词划掉。" },
    { problem: "写得没错，就是没人想看", fix: "把最具体的那件事挪到第一句。" },
    { problem: "五条长得都一样", fix: "别说“再来五条”。给它五个不同的人，一人一条。" },
    { problem: "卖点被吹大了", fix: "把材料里的原话贴回去，告诉它只能用这些。" },
  ],
  earn: {
    title: "会了以后，替人写", who: "东西不错、说不清楚的人：楼下的面馆、自己做手工的人、要招生的小工作室。",
    offers: [
      { name: "十条拿来就能发的", gives: "去店里待一小时，记下真事，写十条，注明哪条发哪里", price: "十条一组" },
      { name: "把商品页重写一遍", gives: "标题、卖点、常见问题，每句话都指得回材料", price: "按商品报价" },
      { name: "一份店里自己能用的写法", gives: "这家店怎么说话、不说什么，再给三条能照着改的", price: "按份报价，写明教几次" },
    ],
    first: ["去一家你常去的店，免费写三条。", "让老板念给你听，他念不顺的地方就改掉。", "有一条真的带来了客人，再谈下一组多少钱。"],
    never: [{ text: "别替人写没发生过的体验和好评。" }, { text: "体验分享里带了购买链接，要标明“广告”。", evidence: "adrule" }, { text: "别保证阅读量和成交。你能保证的是每句话都是真的。" }],
  },
  evidence: [
    { id: "aibang", name: "AI 工具帮：四款国产 AI 写东西", grade: "solo", url: "https://aibang.help/reviews/ai-writing-tools-comparison-2026/", testedAt: "2026-07-18", kind: "external", how: "小红书、周报、公众号各出一道题，四款各写一遍，自己打星", limit: "页面说明里有推广链接；一家网站自己打的分，五个月前的版本" },
    { id: "poju", name: "破局燎：六款写同一篇博客", grade: "solo", url: "https://blog.csdn.net/haoxinpoju/article/details/161829868", testedAt: "2026-06-09", kind: "external", how: "同一句话，让六款各写一篇一千字的技术博客，分七项打分", limit: "一个人打的分，他自己也说换个人评，第一名可能就变；没写各家用的哪个版本" },
    { id: "dfkai", name: "dfkai：五款写手环文案", grade: "solo", url: "https://www.joinlearn.com/blog/chinese-ai-models-comparison", testedAt: "2026-02-08", kind: "external", how: "同一道题，给年轻人写 200 字的智能手环文案，10 分制", limit: "十个月前的旧版本；一个人打分，没贴原文" },
    { id: "linkedin", name: "Joos 等人：AI 改过的帖子看得出来吗", grade: "open", url: "https://arxiv.org/abs/2611.06660", testedAt: "2026-11-04", kind: "study", how: "事先登记的实验，214 人给帖子打分，再猜哪篇被 AI 改过", limit: "英文的职场帖子，中文不一定一样；预印本" },
    { id: "ads", name: "Ju 与 Aral：人带着 AI 做广告", grade: "open", url: "https://arxiv.org/abs/2503.18238", testedAt: "2026-10-15", kind: "study", how: "2,234 人做了 11,024 条广告，再真的投到 X 上，约五百万次展示", limit: "英文广告、海外平台；预印本" },
    { id: "adrule", name: "《互联网广告管理办法》第九条", url: "https://www.gov.cn/gongbao/2023/issue_10506/202306/content_6885261.html", testedAt: "2026-12-13", kind: "official", how: "中国政府网上的原文", limit: "不是法律意见" },
  ],
  next: ["channel-copy", "product-listing", "interview-proposal"],
};
