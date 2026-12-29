import type { ScenePick } from "../src/lib/picks.ts";
import { CODE } from "./picks/code.ts";
import { CONTRACT } from "./picks/contract.ts";
import { COPY } from "./picks/copy.ts";
import { HOMEWORK } from "./picks/homework.ts";
import { MEETING } from "./picks/meeting.ts";
import { POSTER } from "./picks/poster.ts";
import { RESEARCH } from "./picks/research.ts";
import { RESUME } from "./picks/resume.ts";
import { TABLE } from "./picks/table.ts";
import { TRANSLATE } from "./picks/translate.ts";
import { VIDEO } from "./picks/video.ts";

/**
 * 场景结论：这件事该用哪个 AI、配什么、怎么做、怎么换成钱。
 * 外部测评只转述别人测到的，写明谁测的、哪天测的、差在哪；本站没测过的一律写“没有测评”。
 */
export const PICKS: ScenePick[] = [
  {
    slug: "deck", line: "work", want: "我要", title: "做一份汇报 PPT", short: "做 PPT", ask: "做汇报 PPT，用哪个 AI？",
    lead: "没有一款样样都好。先说你最在意什么。",
    chooseTitle: "你最在意哪一点？", checkedAt: "2026-12-28",
    keywords: ["islide", "讯飞智文", "ppt", "pptx", "幻灯片", "演示", "汇报", "述职", "复盘", "路演", "powerpoint", "gamma", "wps"],
    conditions: [
      { id: "logic", label: "先把逻辑理顺", pick: "Kimi", because: "两份中文测评里，它的内容和逻辑都拿了最高分；其中一份是和百度文库并列。", unless: "时间很紧。同一份测评里它最慢，要一分多钟。", strength: "two", evidence: ["keynote", "juejin"] },
      { id: "rush", label: "下午就要交", pick: "豆包", because: "两份中文测评都说它出得最快。", unless: "要拿去见客户。有一份测评说它样式偏年轻，还有一页没生成完。", strength: "two", evidence: ["keynote", "juejin"] },
      { id: "wps", label: "公司用 WPS，要反复改", pick: "WPS AI", because: "“拿到手还要改多少”这一项它得分最高，给的就是能接着编辑的文件。", unless: "很看重样式。同一份测评说它的模板偏老气。", strength: "one", evidence: ["keynote"] },
      { id: "data", label: "行业报告，数据多", pick: "百度文库", because: "逻辑和数据两项都是 4.5 分，它会先翻文库里的资料再写。", unless: "嫌麻烦。要先搜文档、选参考、改大纲，步骤最多。", strength: "one", evidence: ["keynote"] },
      { id: "overseas", label: "要讲透一个观点", pick: "Claude", because: "六款工具做同一份 28 页报告，它的论证和版面评价最高。", unless: "用不了海外产品，或者要在 PowerPoint 里改图表。那次导出的图表不是原生图表。", strength: "one", evidence: ["slideworks"] },
      { id: "pretty", label: "做宣传，要好看", pick: "Gamma", because: "同一场测试里，它和 Claude 的版面都评了“好”。它几分钟就出 20 页，更适合做宣传。", unless: "要深入分析，它会把大段内容压成一张图。免费版一次最多 10 页。", strength: "one", evidence: ["slideworks"] },
      { id: "client", label: "要交给客户，或者拿去卖", pick: "Kimi", because: "它的协议写着，输入和输出的权利都归你，没找到限制商用的条款。百度文库和夸克 PPT 的协议都不许拿生成的 PPT 去商用。", unless: "很依赖现成模板。模板里的图和字体另有授权，动手前先看下面那张表。", strength: "official", evidence: ["kimi-terms", "wenku-terms", "quark-terms"] },
      { id: "private", local: true, label: "材料不能外传", pick: null, instead: "先别上传", because: "只告诉它听众、页数和大纲。数字和名字留在自己电脑里填。", unless: "公司有批准过的工具，那就用那一个。", strength: "own", evidence: [] },
      { id: "free", label: "一分钱不想花", pick: null, instead: "先用手上那个", because: "免费额度变得快。我们只核到 Kimi 的价格页，上面没写免费版能做几份 PPT。先做 3 页，再点一下导出：AiPPT 免费注册就能生成，下载却要会员。", unless: "3 页就用完了额度。那就换一家，大纲照样能用。", strength: "own", evidence: ["kimi-price", "aippt-plans"] },
    ],
    clashTitle: "测评也会打架",
    clashes: [
      { about: "Kimi 的排版好不好？", good: "a", a: { text: "五款里最高，4.5 分", evidence: "keynote" }, b: { text: "四款里并列最低，三颗星", evidence: "juejin" }, advice: "拿你自己的一页试：一个标题、三个要点、一张图。" },
      { about: "千问会不会做图表？", good: "b", a: { text: "五款里最低，3 分", evidence: "keynote" }, b: { text: "图表是它的强项", evidence: "juejin" }, advice: "挑数据最多的那一页单独让它做，再决定整份给不给它。" },
    ],
    ideas: [
      { title: "标题写结论", text: "听的人只看标题，也能知道你要说什么。", bad: "三季度渠道收入情况", good: "线上多赚 20 万，盖过线下少的 10 万", evidence: ["slideworks"] },
      { title: "大纲先定死", text: "大纲是你的，工具随时能换。用同一份大纲跑了五款的人说：大纲写得烂，哪款都救不回来。", evidence: ["keynote"] },
      { title: "给它看好样子", text: "同一个模型、同一句话，加上参考页和母版后，那次测试里最接近能直接交的稿。测试的人自己卖模板，打个折听。", evidence: ["slideworks"] },
    ],
    drills: [
      { question: "线上从 100 万到 120 万，线下从 90 万到 80 万。这一页的标题选哪个？", options: [{ text: "三季度各渠道收入情况", why: "这是主题。听的人还得自己找结论。" }, { text: "线上多赚 20 万，盖过线下少的 10 万", why: "一句话说清发生了什么，两个数都能在材料里找到。", right: true }, { text: "全渠道强劲增长", why: "线下明明少了 10 万。" }] },
      { question: "AI 在末页写了“预计明年增长 30%”，材料里没有。怎么办？", options: [{ text: "留着，老板爱看", why: "被问到依据，你答不上来。" }, { text: "改成 20%，保守一点", why: "换个数字还是编的。" }, { text: "去找出处，找不到就删", why: "数字要么有来源，要么不出现。", right: true }] },
      { question: "退货率从 3% 升到 5%，七成是尺码不合。哪个标题没说过头？", options: [{ text: "退货率升到 5%，七成是尺码不合", why: "材料说到哪，它就说到哪。", right: true }, { text: "尺码问题正在拖垮生意", why: "材料只讲了退货，没讲生意怎么样。" }, { text: "退货和客服都有变化", why: "材料没提客服，也没说怎么变。" }] },
    ],
    enough: { title: "什么时候一个就够", text: "内部汇报、10 页以内，从大纲到成稿都用选出来的那一个。要给客户看，再按下面分工。" },
    steps: [
      { title: "定大纲", tool: "用你平时聊天的 AI", why: "大纲留在自己手里，后面换哪款都接得上。", check: "只念标题，能不能讲完整件事？", prompt: "我要做一份汇报。先别写正文，只帮我定大纲。\n\n听众：【谁，他最关心什么】\n听完希望他：【同意什么，或者决定什么】\n时间：【几分钟】\n材料：\n【粘贴材料】\n\n请这样做：\n1. 用一句话写出整份汇报的结论。\n2. 列出不超过 8 页的大纲，每页一个标题。标题写结论，不写主题。\n3. 每页注明靠哪条材料撑着。撑不住的写“缺材料”，不要替我编。" },
      { title: "出初稿", tool: "用选出来的那一款", why: "做 PPT 的工具强在排版，别让它重新想内容。", check: "页数对不对？有没有空页？", prompt: "按下面的大纲做 PPT，一条对一页，不加页，不减页。\n\n要求：\n- 标题照抄，不要改写。\n- 每页一个结论，最多三个要点、一张图。\n- 图表要能编辑；做不到，就把数据表写进备注。\n- 数字照抄，不要四舍五入。\n\n大纲：\n【粘贴大纲】" },
      { title: "挑错", tool: "换另一个 AI", why: "让写的那个自己查，容易放过自己。换一个，只许挑错。", check: "每个数字都指得回原材料吗？", prompt: "你第一次听这份汇报。下面是每页的文字和我的原始材料。\n只挑错，不要重写。\n\n1. 把每页的数字和材料对一遍，列出对不上的。\n2. 哪一页的标题，材料撑不住？\n3. 听完你会追问哪三个问题？哪一页能回答？\n\nPPT 文字：\n【粘贴】\n\n原始材料：\n【粘贴】" },
      { title: "亲手定稿", tool: "在 PowerPoint 或 WPS 里", why: "导出后字体会变、图表可能变成图片，只有打开看才知道。", check: "换一台电脑打开，图表还能改吗？" },
    ],
    rescues: [
      { problem: "有一页是空的", fix: "别整份重来。把那一页的标题和要点单独给它，补好再贴回去。" },
      { problem: "数字被改了", fix: "让它把用到的数字列成一张表，你对着原表一个个划掉。" },
      { problem: "图表导出后改不了", fix: "让它给出数据表，在 PowerPoint 或 WPS 里自己插一张图。" },
      { problem: "每页都塞满字", fix: "告诉它：每页删到只剩一个结论，其余放进备注。" },
      { problem: "做完了，才发现下载要会员", fix: "大纲在你手里，换一款重出。下次先做一页，导得出来再往下做。" },
    ],
    earn: {
      title: "会了以后，拿它接单", who: "有内容、讲不清的人：要见客户的小老板、要开公开课的老师、要做季度汇报的小团队。",
      offers: [
        { name: "把旧 PPT 理一遍", gives: "30 页理成 10 页能讲的，附一份改动说明", price: "按页报价，写明改几次" },
        { name: "做一套能接着用的模板", gives: "母版、六种常用页、配套提示词", price: "按套报价" },
        { name: "带着材料来改", gives: "半天小班，每人带一份真汇报，走之前改完", price: "个人按人头，公司按场" },
      ],
      first: ["找一个真要汇报的熟人，免费改 3 页。", "把改前改后放一起，问他哪一页最省事。", "下一个人开始收钱：先付定金，看过 3 页小样再往下做。"],
      never: [{ text: "别答应中标、融资成功。你能保证的只有内容没写错。" }, { text: "开课别保证学会、涨薪。教育培训广告不许对效果作保证。", evidence: "adlaw" }, { text: "客户的材料别拿去当样品，除非他同意。" }],
    },
    evidence: [
      { id: "keynote", name: "KeyNote 编辑部：五款国产 AI PPT", grade: "solo", url: "https://www.keynote.org.cn/blog/ai-ppt-2026-comparison-china/", testedAt: "2026-06-21", kind: "external", how: "同一份五段大纲，五款各跑一遍，按排版、逻辑、数据、改稿量打分", limit: "打分的是一家编辑部；半年前的版本" },
      { id: "juejin", name: "掘金者阿豪：千问、Kimi、豆包、扣子", grade: "solo", url: "https://juejin.cn/post/7629119876747411519", testedAt: "2026-04-16", kind: "external", how: "同一句提示词做 15 页，打星", limit: "个人作者，没写星级怎么给的；八个月前的版本" },
      { id: "slideworks", name: "Slideworks：六款工具做咨询报告", grade: "solo", url: "https://slideworks.io/resources/specialized-ai-slide-generator-vs-chatgpt-claude", testedAt: "2026-10-05", kind: "external", how: "同一份 28 页英文报告、同一句话，每款跑一次", limit: "英文材料；测试方自己卖 PPT 模板。结论也说没有一款能直接交给客户。12 月 28 日没能重新打开，内容是 12 月 13 日看的" },
      { id: "kimi-price", name: "Kimi 价格页", url: "https://www.kimi.com/membership/pricing", testedAt: "2026-12-13", kind: "official", how: "当天打开看的，页面显示美元：Plus 月付 $19，按年付每月 $15", limit: "国内看到的价格可能不同" },
      { id: "aippt-plans", name: "AiPPT 会员权益对比", url: "https://www.aippt.cn/personal-center", testedAt: "2026-12-28", kind: "official", how: "当天打开看的权益表，注册用户那一列，下载源文件、导出图片和 PDF 都是没有", limit: "没有登录，价钱没看到" },
      { id: "kimi-terms", name: "Kimi 用户服务协议", url: "https://www.kimi.com/user/agreement/modelUse?version=v2", testedAt: "2026-12-15", kind: "official", how: "看的是协议原文，讲输入和输出归谁的那几条", limit: "没有单独写 PPT 模板。不是法律意见" },
      { id: "wenku-terms", name: "百度文库协议", url: "https://edu-wenku.bdimg.com/v1/pc/protocols/pc-user-2025-1756439825082.html", testedAt: "2026-12-15", kind: "official", how: "看的是协议原文，AI 生成的文字、图片和 PPT 模板，除非另有约定，都不许商用", limit: "不是法律意见" },
      { id: "quark-terms", name: "夸克智能服务协议", url: "https://terms.alicdn.com/legal-agreement/terms/c_platform_service_agreement/20240531115521894/20240531115521894.html", testedAt: "2026-12-28", kind: "official", how: "看的是协议原文 3.5 条，专门讲 AI PPT", limit: "协议没写工作汇报算不算商业用途。不是法律意见" },
      { id: "adlaw", name: "《广告法》第二十四条", url: "https://www.gov.cn/guoqing/2021-10/29/content_5647620.htm", testedAt: "2026-12-13", kind: "official", how: "中国政府网上的法条原文", limit: "不是法律意见" },
    ],
    shelf: {
      title: "AiPPT、夸克 PPT 这些呢？", lead: "常有人推荐的这四款，我们没找到可信的测评，不排名次。和上面提过的六款放在一起，只比各家自己写明的三件事。",
      rows: [
        { name: "AiPPT", free: { mark: "no", say: "能生成几次，下载要会员" }, data: { mark: "yes", say: "说只为你再次使用而存，不作别的用途" } },
        { name: "夸克 PPT", free: { mark: "unsaid", say: "手册没写收不收费" }, data: { mark: "no", say: "会拿去训练模型，没看到能关的地方" } },
        { name: "美图 LivePPT", free: { mark: "unsaid", say: "生成大纲不要钱，下载没写" }, data: { mark: "unsaid", say: "隐私政策没提" } },
        { name: "iSlide", free: { mark: "no", say: "AI 送几次体验，用完要会员" }, data: { mark: "no", say: "传给第三方大模型，对方可能拿去训练" } },
        { name: "Kimi", free: { mark: "yes", say: "有免费版。能做几份 PPT，没写" }, data: { mark: "no", say: "去掉身份信息后会拿去优化模型，不愿意要找客服" } },
        { name: "千问", free: { mark: "yes", say: "下载免费。能做几份 PPT，没写" }, data: { mark: "no", say: "会随机抽少量对话改进模型，不愿意要联系他们" } },
        { name: "豆包", free: { mark: "yes", say: "基础版免费" }, data: { mark: "yes", say: "默认可能会，设置里能关掉" } },
        { name: "WPS AI", free: { mark: "no", say: "WPS 免费，AI 排版要大会员，一年 268 元" }, data: { mark: "unsaid", say: "还没核到" } },
        { name: "百度文库", free: { mark: "no", say: "单月 39 元。7 天体验卡 2 元，到期自动续费" }, data: { mark: "unsaid", say: "还没核到" } },
        { name: "Gamma", free: { mark: "yes", say: "一次给 400 点，用完不补，每份最多 10 页" }, data: { mark: "yes", say: "个人版默认会，设置里能关掉" } },
      ],
      missing: "讯飞智文和 ChatPPT 没列。12 月 28 日去看，前一个把我们转去了海外站，后一个的协议页打不开，条款核不了。",
    },
    next: ["data-brief", "cited-brief", "interview-proposal"],
  },
  COPY, TABLE, RESEARCH, CODE, POSTER, VIDEO, MEETING, CONTRACT, TRANSLATE, RESUME, HOMEWORK,
  {
    slug: "feeling", line: "feeling", want: "我想", title: "把一种感觉做成作品", short: "做作品", ask: "把一种感觉做成作品，用哪个 AI？",
    lead: "你的审美、爱好、某个忘不掉的瞬间，先变成看得见的东西，再找到会为它停下来的人。",
    chooseTitle: "你卡在哪一步？", checkedAt: "2026-12-13",
    keywords: ["感觉", "审美", "美学", "爱好", "情绪", "人味", "自媒体", "小红书", "风格", "画", "出图", "图片", "海报", "共鸣", "midjourney", "即梦"],
    conditions: [
      { id: "words", label: "说不清是什么感觉", pick: "手上的聊天 AI", because: "让它当采访的人，一次只问一句，问到你说出看见、听见、摸到了什么。", unless: "它开始替你写感想。让它停下，只许提问。", strength: "own", evidence: [] },
      { id: "image", label: "说得清，画不出来", pick: "即梦", because: "用中文说就行，还能传一张图，让它照那个风格画。", unless: "参考图是别人的作品。只用自己拍的，或者拿到授权的。", strength: "guide", evidence: ["jimeng"] },
      { id: "same", label: "第一张对了，后面全跑偏", pick: "Gemini", because: "官方说可以传几张参考图，或者存下颜色和字体，做成自己的风格，以后 @ 一下就套上。", unless: "海外产品用不了。即梦里可以建“主体”，反复调用同一个人或东西。", strength: "official", evidence: ["nano", "jimeng"] },
      { id: "nuance", label: "味道很细，几句话讲不明白", pick: "Midjourney", because: "把 5 到 10 张图放进一个情绪板，它会取这些图共同的味道。", unless: "画面里一样东西都不能错。测试的人说它得引导，没法完全控制。", strength: "one", evidence: ["jarvis"] },
      { id: "nobody", label: "发了，没人理", pick: null, instead: "先别换 AI", because: "看哪一条被收藏得多，评论里别人用了什么词。照那个方向写得更具体，再发。", unless: "每条都没人停下来。那就换一种感觉，别只换画风。", strength: "own", evidence: [] },
      { id: "boost", label: "想花钱推一把", pick: null, instead: "等一条明显更好的", because: "先不花钱发 9 条。只推比你自己平时好得多的那条，事先定好最多花多少。", unless: "还没有能买的东西。人推来了没处去，钱就白花了。", strength: "own", evidence: [] },
    ],
    proof: {
      title: "人味真的值钱吗？", tiles: [
        { big: "+103%", text: "写明是人做的，说愿意付的价格大约翻倍", detail: "美国 1,006 人，六种商品。填的是“愿意付多少”，没有真掏钱。", evidence: "mindful" },
        { big: "+20.9%", text: "再写明这个人用了自己的判断，又高一截", detail: "和“照流程做的人”比，589 人。", evidence: "mindful" },
        { big: "没多付", text: "标明是人设计的小游戏，买家没有多给钱", detail: "三项实验，1,025 人。AI 独自做的，表现还更好。", evidence: "market" },
      ],
      verdict: "“人做的”三个字不保证值钱。更值得押的，是你注意到了别人没注意的东西。这是我们的判断，两项研究都没有直接测过。",
    },
    ideas: [
      { title: "抽象词换成看得见的", text: "“治愈”谁都能写。你看见的那一幕，只有你写得出。", bad: "孤独但治愈的氛围感", good: "洗衣房只剩一台还在转", evidence: [] },
      { title: "三样不变，只换一样", text: "颜色、视角、语气不变，每次换一个地点。不变的让人认出你，换掉的让人想看下一张。", evidence: [] },
      { title: "想清楚它给人什么", text: "有的让人一个人待着也舒服，适合做成能带走的东西。有的让人发现“还有人跟我一样”，适合做成能一起参加的事。", evidence: [] },
    ],
    drills: [
      { question: "想表达“一个人也挺好”，哪句能直接拿去出图？", options: [{ text: "孤独但治愈，电影感，高级", why: "全是形容词，AI 只能给你一张谁都见过的图。" }, { text: "洗衣房只剩一台还在转，长椅上放着半杯凉掉的豆浆", why: "有地方、有声音、有东西。画得出来，也只像你写的。", right: true }, { text: "一个女孩微笑着看窗外", why: "看得见，但放在哪个故事里都行。" }] },
      { question: "哪个做法能长成一个系列？", options: [{ text: "每张换一种画风，看哪张火", why: "火了也没人知道下一张该找谁。" }, { text: "同样俯拍、同样三种颜色，每次换一家深夜还开着的店", why: "认得出是你，又每次都有新的可看。", right: true }, { text: "把火的那张换个文案再发十遍", why: "这是重复，不是系列。" }] },
      { question: "图是 AI 出的，发小红书怎么说？", options: [{ text: "不说，怕没流量", why: "平台会自己识别，再给你补上标识。" }, { text: "发布时主动标明", why: "平台的规则就是要求主动披露。", right: true }, { text: "有人问了再说", why: "规则要求的是发布时就标。" }] },
    ],
    enough: { title: "什么时候一个就够", text: "感觉还没说清之前，只用一个聊天 AI 加一张感觉卡。先别急着开出图工具。" },
    maker: true,
    steps: [
      { title: "让它采访你", tool: "用你平时聊天的 AI", why: "你说得出的细节，比它替你想的形容词管用。", check: "有没有一句话，你自己看了会愣一下？", prompt: "我想把一种感觉做成作品，但还说不清。请你采访我，规则是：\n\n1. 一次只问一个问题，等我答完再问下一个。\n2. 只问具体的：在哪、几点、看见什么、听见什么、手摸到什么、当时没说出口的话是什么。\n3. 不要替我总结感受，不要用“治愈、孤独、松弛、氛围感”这类词。\n4. 问满 8 个后，把我的原话挑出 5 句最具体的，一个字都不要改。\n\n从这个问题开始：最近哪个瞬间，你想拍下来，但没拍？" },
      { title: "填成感觉卡", tool: "用感觉卡", why: "把说出来的话定成三种颜色、一个视角、几样东西，后面每张都照它做。", check: "把卡片给朋友看 3 秒，他说得出是什么时候、什么地方吗？" },
      { title: "先出一张", tool: "用即梦、Gemini 或 Midjourney", why: "提示词在感觉卡里，复制就能用。先出一张对的，再谈系列。", check: "遮住标题，还看得出是那个瞬间吗？" },
      { title: "亲手改一处", tool: "不用 AI，你自己来", why: "写一行字，贴一张自己拍的照片，录十秒现场的声音。这一处只有你给得出。", check: "这一处换成别人做，会不会不一样？" },
      { title: "换 9 个地方，发 9 条", tool: "发在你常用的平台", why: "三样不变，每条只换一样，才知道别人喜欢的是哪一样。", check: "记下三件事：谁收藏了、原话怎么说、有没有人问哪里买。" },
    ],
    rescues: [
      { problem: "出来的图很美，但谁都能做", fix: "删掉所有形容词，补一样只有你在场才知道的东西。" },
      { problem: "每张都不像一个系列", fix: "把第一张当参考图传回去，写明颜色和视角不变，只换地点。" },
      { problem: "总像别人的画风", fix: "参考图换成自己手机里的照片，别用网上找的图。" },
      { problem: "有人喜欢，没人买", fix: "问收藏的人会把它放在哪。答案是“手机里”和“墙上”，要做的东西完全不同。" },
    ],
    earn: {
      title: "找到会为它停下来的人", who: "收藏了不止一条、在评论里讲自己故事的人。先有他们，再想卖什么。",
      offers: [
        { name: "能带走的", gives: "壁纸包、明信片、小画册、歌单册。适合“一个人待着也舒服”的感觉", price: "先收预订，够了再做" },
        { name: "能一起参加的", gives: "来信栏目、共读、散步局、小展。适合“还有人跟我一样”的感觉", price: "按期或按场，人数写清楚" },
        { name: "给小店做一套", gives: "同一种感觉的 6 张图，加一页说明：颜色、视角、能换什么", price: "按套报价，写明能用在哪、用多久" },
      ],
      first: ["先发满 9 条，不花钱推。", "私信三个收藏过的人，问他想把它放在哪。", "做一个样品收预订。收不到，就换一种东西，别急着换感觉。"],
      never: [{ text: "别用脚本自动运营、冒充真人互动，别合成别人的声音和脸。小红书会限流、禁言或封号。", evidence: "xhs" }, { text: "别照着某位画家的画风做了拿去卖。" }, { text: "AI 出的图，发布时标出来。", evidence: "xhs" }],
    },
    evidence: [
      { id: "mindful", name: "Langer 与 Maymin：人做的东西值多少", grade: "open", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13817128/", testedAt: "2026-11-16", kind: "study", how: "两项事先登记的实验，问人愿意为六种商品付多少", limit: "美国线上受访者，没有真付钱；作者也说嘴上的价可能偏高" },
      { id: "market", name: "Conlon 与 Schwardmann：人和 AI 抢生意", grade: "open", url: "https://arxiv.org/abs/2610.18921", testedAt: "2026-10-12", kind: "study", how: "三项实验，让人和 AI 各自做小游戏，再让人来买", limit: "还没正式发表；只测了小游戏，别的作品不一定一样" },
      { id: "nano", name: "Google：Gemini 的新图片功能", url: "https://blog.google/innovation-and-ai/products/gemini-app/nano-banana-3-gemini-app/", testedAt: "2026-12-08", kind: "official", how: "官方发布说明，18 岁以上用户可用，次数看订阅", limit: "厂商自己的说法，没找到独立测评" },
      { id: "jimeng", name: "贝果科技：即梦怎么用", url: "https://bigolab.com/guides/1605-jimeng-ai-how-to", testedAt: "2026-10-07", kind: "guide", how: "按即梦页面和火山引擎文档整理的步骤", limit: "第三方教程，有 AI 辅助撰写，作者也卖会员充值；没有比较效果" },
      { id: "jarvis", name: "Chase Jarvis：Midjourney 情绪板", grade: "solo", url: "https://chasejarvis.com/blog/how-to-control-midjourney-style-references-image-references-and-moodboards/", testedAt: null, kind: "external", how: "在 v7 里逐项试了参考图、风格码和情绪板", limit: "页面没写日期，现在的版本更新；官方说明要过人机验证，没看到" },
      { id: "xhs", name: "IT之家：小红书 AI 治理规则", url: "https://www.ithome.com/0/987/042.htm", testedAt: "2026-08-07", kind: "official", how: "媒体转述平台公告", limit: "发布前以小红书站内规则为准" },
    ],
    next: ["channel-copy", "interview-proposal", "bookmark-kit"],
  },
];

/** 场景多了，按“在做什么”分成四堆。首页、目录和 /picks 都用这个顺序。 */
export const PICK_GROUPS: { title: string; slugs: string[] }[] = [
  { title: "写和讲", slugs: ["deck", "copy", "resume", "translate"] },
  { title: "读和查", slugs: ["research", "table", "contract", "meeting"] },
  { title: "画和拍", slugs: ["poster", "video", "feeling"] },
  { title: "做和学", slugs: ["code", "homework"] },
];
