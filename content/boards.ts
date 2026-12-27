import type { Board } from "../src/lib/boards.ts";

/**
 * 能画成图的测评，一项一张。数字都从原文抄来，2026-12-14 逐项对过。
 * 写不进来的：只有文字评价的、只公布一家成绩的、要过人机验证才能看的。
 */
export const BOARDS: Record<string, Board[]> = {
  deck: [
    { kind: "bar", id: "speed", label: "快", say: "豆包出得最快", evidence: "juejin", on: ["rush"], max: 5, unit: " 星", note: "另一份测评掐过表：豆包最快一次 18 秒，Kimi 要一分多钟。", rows: [{ name: "豆包", value: 5 }, { name: "Kimi", value: 3 }, { name: "千问", value: 3 }, { name: "扣子", value: 3 }] },
    { kind: "bar", id: "logic", label: "逻辑", say: "Kimi 和百度文库的逻辑最清楚", evidence: "keynote", on: ["logic"], max: 5, unit: " 分", rows: [{ name: "豆包", value: 4 }, { name: "Kimi", value: 4.5 }, { name: "千问", value: 4 }, { name: "WPS AI", value: 4 }, { name: "百度文库", value: 4.5 }] },
    { kind: "bar", id: "layout", label: "排版", say: "Kimi 排得最好看", evidence: "keynote", on: [], max: 5, unit: " 分", note: "另一份测评给 Kimi 的设计只打了三颗星，拿你自己的一页试试。", rows: [{ name: "豆包", value: 3.5 }, { name: "Kimi", value: 4.5 }, { name: "千问", value: 3.5 }, { name: "WPS AI", value: 3 }, { name: "百度文库", value: 3 }] },
    { kind: "bar", id: "data", label: "数据", say: "数据这块，百度文库最扎实", evidence: "keynote", on: ["data"], max: 5, unit: " 分", rows: [{ name: "豆包", value: 4 }, { name: "Kimi", value: 4 }, { name: "千问", value: 3 }, { name: "WPS AI", value: 3.5 }, { name: "百度文库", value: 4.5 }] },
    { kind: "bar", id: "edit", label: "好改", say: "WPS AI 给的文件最好改", evidence: "keynote", on: ["wps"], max: 5, unit: " 分", rows: [{ name: "豆包", value: 3.5 }, { name: "Kimi", value: 3.5 }, { name: "千问", value: 4 }, { name: "WPS AI", value: 4.5 }, { name: "百度文库", value: 3 }] },
    { kind: "bar", id: "story", label: "讲观点", say: "Claude 最会讲清一个观点", evidence: "slideworks", on: ["overseas"], max: 4, unit: "", note: "原文给的是评语，分强、好、一般、弱四档，柱子按档次画。", rows: [{ name: "ChatGPT", value: 2, text: "一般" }, { name: "Claude", value: 4, text: "强" }, { name: "Gamma", value: 2, text: "一般" }, { name: "Perceptis", value: 3, text: "好" }, { name: "Oria", value: 2, text: "一般" }, { name: "Plus AI", value: 2, text: "一般" }] },
    { kind: "bar", id: "visual", label: "版面", say: "Gamma 和 Claude 的版面都不错", evidence: "slideworks", on: ["pretty"], max: 4, unit: "", note: "两家都评了“好”。Gamma 几分钟就出，测的人说它适合做宣传；Claude 用了 11 分钟。", rows: [{ name: "ChatGPT", value: 2, text: "一般" }, { name: "Claude", value: 3, text: "好" }, { name: "Gamma", value: 3, text: "好" }, { name: "Perceptis", value: 1, text: "弱" }, { name: "Oria", value: 1, text: "弱" }, { name: "Plus AI", value: 1, text: "弱" }] },
  ],
  table: [
    { kind: "bar", id: "analyse", label: "看数据", say: "看数据，Kimi Work 第一", evidence: "superclue", on: ["several", "trial"], max: 100, unit: " 分", note: "八款一起测，只公布了前三名。第八名的 16 分，是按“最高最低差 72 分”倒推的。", rows: [{ name: "Kimi Work", value: 88 }, { name: "WorkBuddy", value: 86.13 }, { name: "豆包工作", value: 81.5 }, { name: "第八名", value: 16 }] },
    { kind: "bar", id: "doc", label: "写报告", say: "写成文档，豆包工作最稳", evidence: "superclue", on: ["report"], max: 100, unit: " 分", note: "第二名落后它 4 分多。八款一起测，这里只有公布出来的前三名。", rows: [{ name: "豆包工作", value: 87.12 }, { name: "WorkBuddy", value: 82.45 }, { name: "百度搭子", value: 82.93 }] },
    { kind: "bar", id: "live", label: "会更新", say: "表格里的 AI，大多给你写死的数", evidence: "rows", on: ["live"], max: 100, unit: "%", note: "比的是结果会不会跟着原数据变。测的人自己卖 Rows，它的 74% 打个折听。", rows: [{ name: "Excel", value: 8 }, { name: "谷歌表格", value: 6 }, { name: "Shortcut", value: 13 }, { name: "Julius", value: 0 }, { name: "Rows", value: 74 }] },
    { kind: "bar", id: "jobs", label: "哪种活", say: "写公式能帮忙，透视表靠不住", evidence: "wtm", on: ["pivot"], max: 100, unit: " 分", jobs: true, note: "六个模型里，每种活的最高分。", rows: [{ name: "写公式", value: 65 }, { name: "画图", value: 61 }, { name: "标颜色", value: 36 }, { name: "透视表", value: 10 }] },
    { kind: "bar", id: "model", label: "财务模型", say: "搭财务模型，前三名几乎打平", evidence: "vals", on: ["model"], max: 100, unit: "%", margin: 2.2, note: "每家只放分最高的那个模型。误差约 2.2 分，前三名差得比误差还小，算打平。", rows: [{ name: "ChatGPT", value: 78.23, sub: "GPT-6.3 Astra" }, { name: "Claude", value: 77.38, sub: "Fable 5.2" }, { name: "Gemini", value: 76.47, sub: "4 Carbon" }, { name: "千问", value: 71.98, sub: "3.8 Max" }, { name: "Kimi", value: 71.26, sub: "K3" }, { name: "DeepSeek", value: 69.17, sub: "V4.1 Flash" }] },
    { kind: "bar", id: "total", label: "总分", say: "八款办公 AI，前四名咬得很紧", evidence: "superclue", on: [], max: 100, unit: " 分", note: "文档、材料、数据三类活合起来的总分。", rows: [{ name: "Kimi Work", value: 84.57 }, { name: "WorkBuddy", value: 83.99 }, { name: "豆包工作", value: 85.33 }, { name: "百度搭子", value: 82.68 }, { name: "千问办公", value: 78.38 }, { name: "小浣熊", value: 69.2 }, { name: "讯飞星火", value: 69.12 }, { name: "纳米", value: 53.13 }] },
  ],
  copy: [
    { kind: "bar", id: "social", label: "小红书", say: "发小红书，豆包最像人在说话", evidence: "aibang", on: ["social"], max: 5, unit: " 星", rows: [{ name: "豆包", value: 5 }, { name: "千问", value: 3 }, { name: "DeepSeek", value: 3 }, { name: "Kimi", value: 3 }] },
    { kind: "bar", id: "zhihu", label: "知乎", say: "发知乎，DeepSeek 道理讲得最清楚", evidence: "aibang", on: ["argue"], max: 5, unit: " 星", rows: [{ name: "豆包", value: 3 }, { name: "千问", value: 4 }, { name: "DeepSeek", value: 5 }, { name: "Kimi", value: 4 }] },
    { kind: "bar", id: "weekly", label: "周报", say: "写周报，千问格式最整齐", evidence: "aibang", on: ["office"], max: 5, unit: " 星", rows: [{ name: "豆包", value: 3 }, { name: "千问", value: 5 }, { name: "DeepSeek", value: 4 }, { name: "Kimi", value: 4 }] },
    { kind: "bar", id: "minutes", label: "会议纪要", say: "会议纪要，千问和 Kimi 一样好", evidence: "aibang", on: [], max: 5, unit: " 星", rows: [{ name: "豆包", value: 3 }, { name: "千问", value: 5 }, { name: "DeepSeek", value: 3 }, { name: "Kimi", value: 5 }] },
    { kind: "bar", id: "ad", label: "短广告", say: "两百字的短文案，DeepSeek 最自然", evidence: "dfkai", on: [], max: 10, unit: " 分", note: "这份是二月的旧版本，和上面几张不是同一拨人打的分。", rows: [{ name: "豆包", value: 7.5 }, { name: "千问", value: 8 }, { name: "DeepSeek", value: 9 }, { name: "Kimi", value: 7.5 }, { name: "文心一言", value: 6.5 }] },
  ],
  research: [
    { kind: "bar", id: "errors", label: "出错", say: "千问出错最少，ChatGPT 紧跟着", evidence: "hku", on: ["fake"], max: 100, unit: "", lower: true, note: "论文没给总分。这里把六类错误的比率加起来再乘 100，是我们算的；Grok 缺三类，没放进来。", rows: [{ name: "ChatGPT", value: 62.2 }, { name: "Gemini", value: 70 }, { name: "千问", value: 60.6 }, { name: "Perplexity", value: 82.8 }, { name: "Salesforce", value: 73.4 }] },
    { kind: "bar", id: "missed", label: "漏条件", say: "ChatGPT 最守得住你给的条件", evidence: "hku", on: ["strict"], max: 30, unit: "%", lower: true, rows: [{ name: "ChatGPT", value: 4.2 }, { name: "Gemini", value: 18.8 }, { name: "千问", value: 10.5 }, { name: "Perplexity", value: 18.4 }, { name: "Salesforce", value: 28.5 }] },
    { kind: "bar", id: "links", label: "假链接", say: "查得越深，假链接不一定越少", evidence: "penn", on: ["quick"], max: 15, unit: "%", lower: true, note: "测的都是旧模型。", rows: [{ name: "ChatGPT 深度研究", value: 3.5 }, { name: "ChatGPT 联网", value: 8.8, sub: "GPT-4o" }, { name: "Gemini 深度研究", value: 13.3, sub: "2.5 Pro" }, { name: "Gemini 联网", value: 4.8, sub: "2.5 Pro" }, { name: "Claude 联网", value: 3.2, sub: "3.7 Sonnet" }] },
    { kind: "bar", id: "recheck", label: "点一遍", say: "让它自己点一遍，坏链接几乎没了", evidence: "penn", on: ["links"], max: 20, unit: "%", lower: true, jobs: true, note: "GPT-5.1，435 道题，比的是打不开的链接占多少。", rows: [{ name: "直接交卷", value: 16 }, { name: "点一遍再交", value: 0.6 }] },
    { kind: "bar", id: "admit", label: "肯认输", say: "没有答案的题，千问多半会说查不到", evidence: "hku", on: [], max: 100, unit: "%", note: "25 道没有答案的题。Salesforce 那款是开源框架，要自己搭。", rows: [{ name: "ChatGPT", value: 28 }, { name: "Gemini", value: 0 }, { name: "千问", value: 72 }, { name: "Perplexity", value: 32 }, { name: "Grok", value: 8 }, { name: "Salesforce", value: 80 }] },
    { kind: "bar", id: "right", label: "答对", say: "有答案的难题，谁都答不好", evidence: "hku", on: [], max: 100, unit: "%", note: "25 道特意挑的难题，每道跑两遍，对一次就算对。", rows: [{ name: "ChatGPT", value: 28 }, { name: "Gemini", value: 12 }, { name: "千问", value: 0 }, { name: "Perplexity", value: 16 }, { name: "Grok", value: 24 }, { name: "Salesforce", value: 0 }] },
  ],
  feeling: [
    { kind: "grid", id: "can", label: "谁能做什么", say: "画得像不像你，看它记得住什么", evidence: "jimeng", on: ["image", "same", "nuance"], note: "没人拿同一道题比过这三款，只能比有没有。即梦看的是教程，Gemini 看的是官方说明，Midjourney 看的是一份测评。空着是没查到，不等于没有。", cols: ["即梦", "Gemini", "Midjourney"], rows: [
      { label: "照着一张图的风格画", cells: ["能", "能", "能"] }, { label: "反复用同一个人或东西", cells: ["建“主体”", null, null] }, { label: "记住你的颜色和字体", cells: [null, "存成风格", null] }, { label: "取几张图共同的味道", cells: [null, null, "情绪板"] },
    ] },
  ],
  code: [
    { kind: "bar", id: "holes", label: "漏洞", say: "AI 写的代码，防得住哪种漏洞", evidence: "veracode", on: ["public"], max: 100, unit: "%", jobs: true, note: "没带漏洞的占多少，越高越好。做测试的公司卖的就是查漏洞的工具，打个折听。", rows: [{ name: "数据库被人改", value: 83 }, { name: "最好的一款", value: 68 }, { name: "所有模型平均", value: 56 }, { name: "网页被塞脚本", value: 15 }] },
  ],
  video: [
    { kind: "bar", id: "sound", label: "画面加声音", say: "画面和声音放在一起，Seedance 最好", evidence: "hkuv", on: ["talk"], max: 5, unit: " 分", note: "收的是四月以前的版本，Sora 2 Pro 已经下架。海螺当时不出声音，没进这一项。", rows: [{ name: "即梦", value: 3.86, sub: "Seedance 2.0 Pro" }, { name: "Gemini", value: 3.51, sub: "Veo 3.1" }, { name: "Vidu", value: 3.49, sub: "Q3 Pro" }, { name: "Sora", value: 3.35, sub: "2 Pro" }, { name: "可灵", value: 3.28, sub: "3.0" }, { name: "通义万相", value: 2.95, sub: "2.6" }] },
    { kind: "bar", id: "picture", label: "只看画面", say: "只看画面，还是 Seedance 领先", evidence: "hkuv", on: [], max: 5, unit: " 分", note: "十二款里挑了大家听过的八款。收的是四月以前的版本。", rows: [{ name: "即梦", value: 3.84, sub: "Seedance 2.0 Pro" }, { name: "Gemini", value: 3.47, sub: "Veo 3.1" }, { name: "Vidu", value: 3.44, sub: "Q3 Pro" }, { name: "Sora", value: 3.27, sub: "2 Pro" }, { name: "可灵", value: 3.27, sub: "3.0" }, { name: "通义万相", value: 3.22, sub: "2.6" }, { name: "海螺", value: 2.95, sub: "2.3" }, { name: "智谱", value: 2.92, sub: "CogVideoX-3" }] },
    { kind: "bar", id: "guided", label: "带一张图", say: "给一张图再出视频，差距拉开了", evidence: "hkuv", on: [], max: 5, unit: " 分", note: "和“只看画面”是同一份报告、同一把尺子。多数模型带上图反而低了。", rows: [{ name: "即梦", value: 3.79, sub: "Seedance 2.0 Pro" }, { name: "Vidu", value: 3.49, sub: "Q3 Pro" }, { name: "Gemini", value: 3.41, sub: "Veo 3.1" }, { name: "Sora", value: 3.17, sub: "2 Pro" }, { name: "可灵", value: 2.91, sub: "3.0" }, { name: "通义万相", value: 2.75, sub: "2.6" }, { name: "智谱", value: 2.7, sub: "CogVideoX-3" }, { name: "海螺", value: 2.62, sub: "2.3" }] },
  ],
  contract: [
    { kind: "bar", id: "planted", label: "找错", say: "合同里埋的错，各找出多少", evidence: "scrub", on: ["final"], max: 100, unit: "%", note: "英文合同，九类错误取平均。每家只列找得最多的那款；千问测的是开放版。", rows: [{ name: "ChatGPT", value: 75, sub: "GPT-5.5" }, { name: "Gemini", value: 74.4, sub: "3.1 Pro" }, { name: "Claude", value: 68.6, sub: "Sonnet 4.6" }, { name: "千问", value: 43.8, sub: "3.5 开放版" }] },
  ],
  meeting: [
    { kind: "bar", id: "notes", label: "理待办", say: "同一段会议记录，千问和 Kimi 理得最好", evidence: "aibang", on: ["todo"], max: 5, unit: " 星", rows: [{ name: "千问", value: 5 }, { name: "Kimi", value: 5 }, { name: "豆包", value: 3 }, { name: "DeepSeek", value: 3 }] },
  ],
  translate: [
    { kind: "bar", id: "zh", label: "英文翻中文", say: "英文翻中文，请人来打分", evidence: "wmt", on: ["best", "home", "gist"], max: 100, unit: " 分", note: "挑了大家用得到的六个。千问参赛的是 27b 小模型，不是它最强的那款。", rows: [{ name: "Gemini", value: 79.3, sub: "3.1 Pro" }, { name: "DeepSeek", value: 75.3, sub: "V4 Pro" }, { name: "ChatGPT", value: 73.3, sub: "GPT-5.5" }, { name: "谷歌翻译", value: 69.2 }, { name: "Mistral", value: 67.6, sub: "Medium 3.5" }, { name: "千问", value: 63.8, sub: "3.6 27b" }] },
  ],
};
