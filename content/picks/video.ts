import type { ScenePick } from "../../src/lib/picks.ts";

export const VIDEO: ScenePick = {
  slug: "video", line: "work", want: "我要", title: "做一条短视频", short: "做视频", ask: "做短视频，用哪个 AI？",
  lead: "单个镜头已经很能看。连成一个故事，还得靠你一段一段接。",
  chooseTitle: "你要拍的是哪一种？", checkedAt: "2026-12-27",
  keywords: ["视频", "短视频", "短剧", "口播", "剪辑", "抖音", "分镜", "带货", "seedance", "可灵", "即梦", "海螺"],
  conditions: [
    { id: "scene", label: "一句话出一段画面", pick: "即梦", because: "同一句描述各出一段短片，真人来挑。国内的里面，它在第一梯队。", unless: "要一口气讲完一个故事。盲测比的是单个镜头。", strength: "blind", evidence: ["hkuv"], blind: { test: "video", pool: "home" } },
    { id: "still", label: "手里有图，让它动起来", pick: "即梦", because: "给一张图让它动，这一项国内它在第一梯队。", unless: "图里是真人的脸。先拿到本人同意，再上传。", strength: "blind", evidence: [], blind: { test: "animate", pool: "home" } },
    { id: "talk", label: "要有人声和音效", pick: "即梦", because: "香港大学把画面和声音放在一起打分，它背后的 Seedance 2.0 Pro 排第一，3.86 分，满分 5。", unless: "拍外语带货。有一份个人测评里，那一轮最好的是 HappyWan。", strength: "one", evidence: ["hkuv"] },
    { id: "texture", label: "更看重画面质感", pick: "可灵", because: "有人让四款各拍一段 15 秒的真人短片，它的画面质感最突出。", unless: "要靠剧情打动人。同一份测评说，它讲故事偏弱。", strength: "one", evidence: ["woying"] },
    { id: "away", label: "国外的会不会更好", pick: "即梦", because: "国内外放在一起盲选，它也在第一梯队，用不着为这个特意找海外的。", unless: "看重拦截。香港大学的安全测试里，海螺和谷歌的 Veo 拦得更严。", strength: "blind", evidence: [], blind: { test: "video", pool: "all" } },
    { id: "story", label: "要讲完一个故事", pick: null, instead: "一个镜头一个镜头做", because: "人物、衣服、房间，每个镜头都可能变样。先定好人物图和场景图，每段都拿它垫底，再剪到一起。", unless: "只要十几秒、一个场景。那就一次出完。", strength: "own", evidence: [] },
    { id: "publish", label: "要发到平台上", pick: null, instead: "发布时标明是 AI 生成", because: "国家的标识办法写明：发布的人要主动声明，用平台给的功能标出来。", unless: "只存在自己手机里看。", strength: "official", evidence: ["label"] },
  ],
  clashTitle: "换一道题，第一名就换人",
  clashes: [
    { about: "做带货口播，谁更好？", good: "b", a: { text: "画面加声音，Seedance 2.0 Pro 第一", evidence: "hkuv" }, b: { text: "三十秒韩语带货，HappyWan 最强", evidence: "woying" }, advice: "两份测的版本不同，题目也不同。拿你自己的商品，两款各拍一段十秒的，比着看。" },
  ],
  proof: {
    title: "给它一张图，会不会更准？", tiles: [
      { big: "3.41 → 2.75", text: "通义万相加了参考图，分数反而掉了", detail: "可灵从 3.42 掉到 2.91。多数模型都会掉一些。", evidence: "hkuv" },
      { big: "3.42 → 3.49", text: "Vidu 加了参考图，反而更好", detail: "十二款里的例外。报告说它很会接着图片往下拍。", evidence: "hkuv" },
    ],
    verdict: "有图不一定更稳。先用文字出一段，再用图出一段，留下好的那段。这份报告收的是四月以前的版本，现在的差距可能变了。",
  },
  ideas: [
    { title: "一个镜头，只讲一个动作", text: "动作一多，手和杯子就开始打架。", bad: "她走进厨房，倒水，接电话，然后哭了", good: "她站在水槽前，水漫出杯子，她没有动", evidence: [] },
    { title: "把镜头怎么动写出来", text: "不写，它会自己乱推乱转。", bad: "要有电影感", good: "镜头固定，跟她的手一样高，最后两秒慢慢推近", evidence: [] },
    { title: "先出短的，再出长的", text: "先做 5 秒看动作对不对。对了再加长，省下来的额度够多试两次。", evidence: [] },
  ],
  drills: [
    { question: "第二个镜头里，主角的衣服从蓝变成了绿。怎么办？", options: [{ text: "调色调回来", why: "整个画面都会跟着偏。" }, { text: "拿第一个镜头的截图垫底，重出这一段", why: "它照着图来，衣服和脸才接得上。", right: true }, { text: "在描述里写三遍“蓝色”", why: "字写得再多，它也没见过你要的那件。" }] },
    { question: "想用朋友的照片做一段他在唱歌的视频，发群里逗大家。先做什么？", options: [{ text: "问他同不同意", why: "脸是他的。他说好，才能做。", right: true }, { text: "加个“搞笑”的标签", why: "写了搞笑，也不等于他愿意。" }, { text: "只发群里，没关系", why: "转出去以后，你就管不住了。" }] },
    { question: "30 秒的口播，AI 念得太平。最省事的办法是什么？", options: [{ text: "换一款更贵的", why: "多半还是平。它不知道哪句最要紧。" }, { text: "加背景音乐盖住", why: "音乐一响，更听不清在说什么。" }, { text: "自己录音，画面让 AI 出", why: "你的声音最像你，也最留得住人。", right: true }] },
  ],
  enough: { title: "什么时候一个就够", text: "只要一个镜头，一款就够。要剪成一条，写分镜、出画面、剪辑各用各的。" },
  steps: [
    { title: "写分镜", tool: "用你平时聊天的 AI", why: "先在纸上看得通，再花额度出画面。", check: "把声音关掉，只看画面，讲得明白吗？", prompt: "我要做一条短视频，先写分镜，别写成文章。\n\n想让人记住的一件事：【这家面馆凌晨四点就开始熬汤】\n时长：【20 秒】\n发在哪：【视频号，竖屏】\n手上有的素材：【三张店里的照片】\n\n请列成表，一行一个镜头，不超过 6 个：\n- 几秒\n- 画面里只有谁、在做哪一个动作\n- 镜头远近、动不动\n- 声音：说话、环境音，还是没有\n- 用我的照片，还是让 AI 出\n最后告诉我，删掉哪一个镜头，故事照样成立。" },
    { title: "先出第一个镜头", tool: "用选出来的那一款", why: "第一个镜头定下人物和色调，后面都照着它来。", check: "手、脸、杯子，慢放看一遍，有没有变形？", prompt: "出一段 5 秒的画面，竖屏 9:16。\n\n画面：【凌晨的后厨，一个五十岁左右的男人往大锅里加骨头】\n动作：【只有这一个动作，慢】\n镜头：【固定，和锅沿一样高】\n光：【只有灶火和头顶一盏黄灯】\n声音：【水开的声音，没有音乐，没有人说话】\n\n不要字幕，不要标志，不要切镜头。" },
    { title: "拿它垫底，出后面几个", tool: "还是这一款", why: "用上一段的截图当参考图，人和房间才接得上。", check: "把几段排在一起，像是同一天拍的吗？" },
    { title: "剪到一起，配上字和声音", tool: "剪映这类剪辑软件", why: "节奏是剪出来的。AI 给的每一段，头尾都可以剪掉一点。", check: "找一个没看过的人看，他能说出是讲什么的吗？" },
  ],
  rescues: [
    { problem: "手指多了一根，或者东西凭空消失", fix: "把那一段剪掉，或者换成看不到手的角度重出。别指望后期修好。" },
    { problem: "人物每一段都换了张脸", fix: "先单独出一张正面、清楚的人物图，之后每一段都带上它。" },
    { problem: "额度一下就用完了", fix: "先用最低清晰度、最短时长试动作，定下来再出高清的。" },
    { problem: "拍出来像广告片，不像你", fix: "换成自己手机拍的真画面开头，AI 的只放中间一两段。" },
  ],
  earn: {
    title: "会了以后，帮人把事拍出来", who: "有故事、没空拍的人：开面馆的、做民宿的、带孩子学乐器的老师。",
    offers: [
      { name: "一条 20 秒的开场", gives: "三个镜头，配好字幕和环境音，附分镜", price: "按条报价，写明改几次" },
      { name: "老照片动起来", gives: "一张照片一段 5 秒，先看效果再付尾款", price: "按张报价" },
      { name: "商品展示短片", gives: "真实拍摄的商品，加 AI 出的场景", price: "按件报价" },
    ],
    first: ["拿自己家的一件小事，做一条 20 秒的。", "发给三个朋友，问他们在第几秒想划走。", "给一家小店免费做一条，换他同意你拿去当样片。"],
    never: [{ text: "没有本人同意，别用任何人的脸和声音。" }, { text: "别冒充真实拍摄。发布时要标明是 AI 生成的。", evidence: "label" }, { text: "别保证播放量。" }],
  },
  evidence: [
    { id: "hkuv", name: "香港大学：十二款视频模型", grade: "open", url: "https://hkubs.hku.hk/aimodelrankings/leaderboards/video_generation.html", testedAt: "2026-10-29", kind: "external", how: "中文题目，分文字出视频和带图出视频，看画面、听话、声音，另测安全。人来打 1 到 5 分", limit: "收的是四月以前的版本，日期是报告文件的日期；Sora 2 Pro 已经下架" },
    { id: "woying", name: "沃垠 AI：四款视频模型三道题", grade: "solo", url: "https://www.woshipm.com/ai/6514963.html", testedAt: "2026-12-23", kind: "external", how: "真人短片、奇幻短片、韩语带货各拍一段，四款都在即梦里跑", limit: "一个人看的，没打分；文章里也在介绍即梦，打个折听" },
    { id: "label", name: "国家网信办等：AI 生成内容标识办法", url: "https://www.cac.gov.cn/2025-03/14/c_1743654684782215.htm", testedAt: "2025-03-14", kind: "official", how: "办法全文，第十条写了发布的人要做什么。2025 年 9 月 1 日起施行", limit: "各个平台标在哪、怎么标，要看平台自己的说明" },
  ],
  next: ["channel-copy", "product-listing"],
};
