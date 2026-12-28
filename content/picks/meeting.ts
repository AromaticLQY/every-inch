import type { ScenePick } from "../../src/lib/picks.ts";

export const MEETING: ScenePick = {
  slug: "meeting", line: "work", want: "我要", title: "把开会录音理成纪要", short: "理纪要", ask: "整理会议纪要，用哪个 AI？",
  lead: "转成字已经很准。谁说的、谁答应了什么，它常常分不清。",
  chooseTitle: "你手上有什么？", checkedAt: "2026-12-27",
  keywords: ["会议", "纪要", "录音", "转写", "转文字", "待办", "开会", "听悟", "妙记", "访谈", "语音"],
  conditions: [
    { id: "todo", label: "文字已经有了，要理出待办", pick: "千问", because: "同一段会议记录，四款国产的各理一遍，它和 Kimi 都拿了五颗星，豆包和 DeepSeek 是三颗。", unless: "会上的话很绕。先自己把定下来的几件事写在最前面，再交给它。", strength: "one", evidence: ["aibang"] },
    { id: "long", label: "开了两三个小时", pick: "Kimi", because: "贴很长一段材料再提问，这一项国内有几款分不出高下，它是其中之一。", unless: "超过它一次能读的长度。按议题切开，一段一段来。", strength: "blind", evidence: [], blind: { test: "long", pool: "home" } },
    { id: "audio", label: "只有录音，还没转成字", pick: null, instead: "先用通义听悟或飞书妙记转", because: "两家的官网都写着能转文字、整理要点和待办，听悟还写着能分出发言人。没找到靠得住的横向测评，先各拿五分钟试。", unless: "公司规定录音不能上传。看“录音不能传出去”那一条。", strength: "official", evidence: ["tingwu", "miaoji"] },
    { id: "crowd", label: "好几个人抢着说话", pick: null, instead: "谁说的，自己对一遍", because: "有研究让几款大模型听最多二十个人的会，“谁在什么时候说了什么”这一项，错的常常比对的还多。", unless: "每人一个麦克风，或者线上会议分开录。那就准得多。", strength: "one", evidence: ["msasr"] },
    { id: "local", local: true, label: "录音不能传出去", pick: null, instead: "在自己电脑上用 FunASR 转", because: "这是阿里开源的转写工具，装在自己电脑上就能跑，录音不出门。说明里写着支持分开不同的说话人。", unless: "没装过命令行的东西。找同事帮忙装一次，以后就是一行命令。", strength: "official", evidence: ["funasr"] },
    { id: "absent", label: "要发给没来开会的人", pick: null, instead: "先让说话的人看一眼", because: "有人拿 114 场会做测试，三款 GPT 写的纪要，准确度平均最高的也只有 0.58，满分是 1。漏得不多，错得不少。", unless: "只是自己留个底。", strength: "one", evidence: ["cisco"] },
    { id: "small", label: "三五个人，二十分钟", pick: "手上的聊天 AI", because: "散会前花一分钟，口头把定下来的事说一遍，录下这一分钟就够了。", unless: "事后要追责任、要留档。那就老老实实全录。", strength: "own", evidence: [] },
  ],
  proof: {
    title: "哪一步最容易出错？", tiles: [
      { big: "0.58", text: "纪要写得准不准，三款里最好的平均分", detail: "满分 1。114 场会，三款 GPT，差别不大。", evidence: "cisco" },
      { big: "0.94", text: "会上说过的事，写进来的有这么多", detail: "表现最好的一款，满分也是 1。它不太会漏，会写错。", evidence: "cisco" },
      { big: "过 100%", text: "多人抢话时，“谁在何时说了什么”的错误率", detail: "多加的字也算错，所以能超过 100%。六种语言，最多二十个人。", evidence: "msasr" },
    ],
    verdict: "转出来的字可以信个大概。人名、数字、日期、谁答应了什么，这四样回头听一遍录音。",
  },
  ideas: [
    { title: "散会前，把定下来的事念一遍", text: "“小林，周五前，把价格表发给客户。”念出声，AI 听得清，人也赖不掉。", bad: "那就先这样，大家回去推进一下", good: "三件事：小林周五发价格表，老陈下周一约场地，预算我去问", evidence: [] },
    { title: "分成“定了的”和“随口说的”", text: "它最爱把一句“要不试试”写成决定。让它分开放，拿不准的单独列。", bad: "整理成会议纪要", good: "分三栏：定下来的、还在商量的、只是提了一句的。每条附上原话", evidence: ["cisco"] },
    { title: "没有负责人的，就写“没说”", text: "空着比乱填好。乱填一个名字，那个人还不知道自己有活。", evidence: [] },
  ],
  drills: [
    { question: "纪要里写着“决定下月涨价”。你记得会上只是有人提了一句。怎么办？", options: [{ text: "既然写了，就按这个来", why: "一句随口的话，变成了大家的决定。" }, { text: "挪到“还在商量的”，附上原话", why: "原话在，谁都看得出它有没有定。", right: true }, { text: "直接删掉", why: "提这句话的人，可能正等着有人接。" }] },
    { question: "转写稿里，“说话人 2”说“这个我来做”。你不确定是谁。", options: [{ text: "回到那一分钟，听一遍录音", why: "三十秒的事，省得派错活。", right: true }, { text: "让 AI 猜一个", why: "它会猜，还猜得很肯定。" }, { text: "写“团队负责”", why: "写了大家，就等于没有人。" }] },
    { question: "要录音了，会上有一位客户。先做什么？", options: [{ text: "悄悄录，方便整理", why: "对方以后知道了，信任就没了。" }, { text: "录完再说", why: "说晚了，就不是商量，是通知。" }, { text: "开场就问：我录一下方便整理，可以吗？", why: "问一句，对方多半会答应，你也踏实。", right: true }] },
  ],
  enough: { title: "什么时候一个就够", text: "自己人开的短会，一款从头理到尾就行。要发给客户或老板，转写、整理、核对分开做。" },
  steps: [
    { title: "先征得同意，再录", tool: "手机或者会议软件", why: "手机放在桌子中间，比放在你面前收得清楚。", check: "开头十秒放出来听，最远的那个人听得清吗？" },
    { title: "转成字", tool: "通义听悟、飞书妙记，或者自己电脑上的 FunASR", why: "专门做转写的工具，比让聊天 AI 直接听录音稳。", check: "人名、产品名、数字，挑三处回去听。" },
    { title: "理成三栏", tool: "用选出来的那一款", why: "定了的、在商量的、随口提的分开放，才不会把一句闲话变成任务。", check: "每一条都附了原话吗？", prompt: "下面是一次会议的转写稿。请理成三张表，不要写总结段落。\n\n一、定下来的：做什么、谁做、什么时候前、原话是哪一句。\n二、还在商量的：分歧在哪，下次要谁拿什么来谈。\n三、只是提了一句的：谁说的，原话。\n\n规矩：\n- 没说谁来做，就写“没说”。没说日期，就写“没说”。不要替我补。\n- 转写稿里听不清的地方，标出来，写上大概在第几分钟。\n- 会上用的叫法照抄，不要换成别的说法。\n\n参会的人：【名字和做什么的】\n\n转写稿：\n【粘贴】" },
    { title: "发给会上的人确认", tool: "群里或者邮件", why: "本人点了头，才算数。", check: "每个被点名的人，都回了“对”吗？", prompt: "把上面第一张表改成一条群消息，要求：\n\n- 一人一行：@名字，做什么，什么时候前。\n- 写“没说”的单独放在最后，问一句“这件谁来”。\n- 最后一句写：有不对的，今天下班前告诉我。\n- 不加客套话，总共不超过 200 字。" },
  ],
  rescues: [
    { problem: "同一个人被分成了三个", fix: "在参会名单里写清一共几个人，让它按人数合并，合完你听两处核对。" },
    { problem: "行话和产品名全转错了", fix: "先给它一张词表：十来个词，对的写法放前面。大多数转写工具也能加热词。" },
    { problem: "纪要有三页，没人看", fix: "只留第一张表，别的放进链接里。" },
    { problem: "录音里全是空调声", fix: "先挑关键的十分钟，靠近手机重说一遍，比修录音快。" },
  ],
  earn: {
    title: "会了以后，替人把话理清楚", who: "话说得多、没空整理的人：做访谈的、开家长会的、带小团队的、录播客的。",
    offers: [
      { name: "一场会，一张待办表", gives: "三栏分好，每条附原话，当天给", price: "按时长报价" },
      { name: "访谈整理稿", gives: "去掉口水话，留住原来的语气，标出听不清的地方", price: "按录音分钟数报价" },
      { name: "一套开会模板", gives: "议程、散会前念的那段话、发群里的格式", price: "按套报价" },
    ],
    first: ["拿自己下一次开会练手，当天就发出去。", "问同事哪一条写错了，把错的地方记下来。", "帮一个常开会的朋友做两次，再谈怎么收钱。"],
    never: [{ text: "没问过对方，别录音。" }, { text: "整理完，把别人的录音和转写稿都删掉。" }, { text: "听不清的地方写“听不清”，别替人编一句。" }],
  },
  evidence: [
    { id: "aibang", name: "AI 工具帮：四款国产 AI 写东西", grade: "solo", url: "https://aibang.help/reviews/ai-writing-tools-comparison-2026/", testedAt: "2026-07-18", kind: "external", how: "会议纪要这一项，四款各理一遍，自己打星", limit: "页面说明里有推广链接；一家网站自己打的分，五个月前的版本" },
    { id: "cisco", name: "Zhong 等人：114 场会的纪要准不准", grade: "open", url: "https://arxiv.org/abs/2604.21345", testedAt: "2026-05-13", kind: "external", how: "市议会、记者会和公司内部会，三款 GPT 各写一份，拿整理好的标准答案对", limit: "全是英文会，只测了 GPT；分数也是让模型打的" },
    { id: "msasr", name: "Omnilingual-MsASR：多人说话听得清吗", grade: "open", url: "https://arxiv.org/abs/2610.29455", testedAt: "2026-11-03", kind: "external", how: "六种语言，最长三十分钟，最多二十个人，看能不能写对谁在什么时候说了什么", limit: "测的是大模型直接听录音，专门做转写的产品没测；预印本" },
    { id: "tingwu", name: "通义听悟：官网介绍", url: "https://tingwu.aliyun.com/", testedAt: "2026-12-27", kind: "official", how: "当天打开看的官网，写着一小时的录音五分钟转完、分出发言人", limit: "厂商自己的说法；免费能用多久，官网首页没写" },
    { id: "miaoji", name: "飞书妙记：官网介绍", url: "https://www.feishu.cn/product/minutes", testedAt: "2026-12-27", kind: "official", how: "当天打开看的官网，写着语音转文字、会议纪要和待办", limit: "厂商自己的说法；要有飞书账号" },
    { id: "funasr", name: "FunASR：项目说明", url: "https://github.com/modelscope/FunASR", testedAt: "2026-12-27", kind: "official", how: "当天看的中文说明，离线转写、标点、分开说话人都写在里面", limit: "项目自己的说法；要会装 Python" },
  ],
  next: ["meeting-actions", "interview-proposal"],
};
