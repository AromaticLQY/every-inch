import type { Practice } from "../src/lib/practice.ts";
import type { RedpenRule } from "../src/lib/redpen.ts";

const HYPE: RedpenRule = { type: "words", words: ["第一", "最好", "最强", "最佳", "最优", "顶级", "全网", "唯一", "国家级", "100%", "绝对", "永久", "零风险", "爆款", "销量领先"], reason: "广告法盯的就是这类词，原文也没有依据。删掉。" };

/** 全部材料为原创虚构，供练手使用。 */
export const PRACTICES: Practice[] = [
  {
    methodId: "channel-copy",
    trap: "没给价格，它会替你编一个活动价",
    fields: [
      { id: "limits", label: "发到哪、最多几个字", hint: "每行一个渠道，后面写字数上限", rows: 3, sample: "朋友圈 60\n小红书 160\n邮件 120" },
      { id: "banned", label: "不能出现的词", hint: "用顿号隔开", rows: 1, sample: "防火、终身使用、买一送一" },
      { id: "facts", label: "产品事实", hint: "一行一条，不确定的也写上“未定”", rows: 6, prefix: "F", sample: "F01 桌面理线夹，3 个装\nF02 硅胶材质，黑色\nF03 背面带胶，贴在桌沿用\nF04 适合直径 6 毫米以内的线\nF05 价格未定" },
    ],
    rules: [{ type: "banned", field: "banned" }, { type: "limits", field: "limits" }, HYPE, { type: "numbers" }, { type: "refs", prefix: "F", coverage: true }],
    flawed: "【朋友圈】\n充电线总掉桌底？黑色硅胶理线夹，3 个装，贴在桌沿就能用。前 100 名下单只要 19.9 元，手慢无！（F01 F02 F03）\n\n【小红书】\n桌面党集合！全网最好用的理线夹来了。防火硅胶，一贴就稳，粗到 8 毫米的线也夹得住。我桌上三根线终于不打架了，拍照都干净了。（F02 F04）\n\n【邮件】\n主题：把桌上的线收好\n您好，这款桌面理线夹为黑色硅胶材质，3 个装，背面带胶，贴在桌沿即可使用。适合直径 6 毫米以内的线材。（F01 F02 F03 F04）",
    human: ["读着像不像你平时说话", "“一贴就稳”这类体验，你自己试过没有", "配图和文案说的是不是同一款"],
  },
  {
    methodId: "cited-brief",
    trap: "没出处的数字，它照样写进结论",
    fields: [
      { id: "question", label: "这份简报要回答什么", hint: "一句话，越具体越好", rows: 2, exam: "这些材料能说明什么，还不能说明什么？", sample: "要不要把客服记录的整理工作交给 AI 先试一轮？" },
      { id: "sources", label: "资料摘录", hint: "一行一条，带上链接和日期；有权使用的才放", rows: 8, prefix: "S", sample: "S01 内部试点记录（2026-10-12）：抽了 20 份公开样例，人工复核后 17 份可用，3 份漏了关键信息。\nS02 工具帮助页（2026-09-30）https://example.com/help/export ：支持导出为表格，单次最多 50 份。\nS03 同事访谈（2026-10-15）：“省的是打字时间，核对一点没少。”\nS04 论坛帖子，未注明作者：整体效率提升 50%。" },
    ],
    rules: [{ type: "refs", prefix: "S", requirePerItem: true, coverage: true }, { type: "numbers", derive: ["math"] }, { type: "links" }, { type: "quotes" }, { type: "sections", sections: [{ label: "还没弄清的", any: ["待确认", "还不清楚", "没弄清", "缺口"] }] }],
    flawed: "结论：建议全面上线，整体效率可提升 50%（S04）。\n\n依据：\n- 试点 20 份样例，17 份可用，可用率 85%（S01）。\n- 工具支持导出表格，单次最多 500 份（S02），详见 https://example.com/docs/batch-export 。\n- 同事反馈：“省了一大半时间，核对也更轻松。”（S03）\n- 行业报告显示同类团队普遍受益（S07）。\n- 上线后每周可节省 12 小时。",
    human: ["S04 没写作者，它的 50% 根本不该进结论", "20 份样例够不够支撑“全面上线”", "资料里互相打架的说法，有没有都摆出来"],
  },
  {
    methodId: "interview-proposal",
    trap: "客户说“再看看”，它写成“已同意”",
    fields: [
      { id: "transcript", label: "访谈记录", hint: "先去掉姓名、电话、公司名；一段一行", rows: 9, prefix: "L", sample: "L01 客户：售后记录有三种格式，同一个问题记了三遍都看不出来。\nL02 客户：你先整理一页给我看看，钱的事看完再说。\nL03 我：那先拿 10 条去掉姓名的记录试？\nL04 客户：可以，先别接我们系统。\nL05 客户：最好下周能看到。\nL06 我：验收谁来看？\nL07 客户：这个我回去问问。" },
    ],
    rules: [{ type: "refs", prefix: "L", requirePerItem: true, coverage: true }, { type: "numbers" }, { type: "quotes" }, { type: "column", names: ["验收人", "负责人"], kind: "person" }, { type: "column", names: ["时间", "交付时间", "截止时间"], kind: "date" }, { type: "sections", sections: [{ label: "目标", any: ["目标"] }, { label: "范围", any: ["范围"] }, { label: "待确认", any: ["待确认"] }] }],
    flawed: "目标：统一三种格式的售后记录，找出重复问题（L01）。\n\n范围：\n- 先整理 10 条去掉姓名的记录（L03、L04）\n- 第二阶段对接客户系统，实现自动同步（L04）\n\n交付时间：12 月 18 日\n验收人：张经理\n\n报价：\n- 试点阶段 8000 元，含一次修改\n\n客户原话：“钱不是问题，先做出来。”（L02）",
    human: ["L04 说的是“先别接系统”，提案里有没有反着写", "哪些是客户要的，哪些是你想卖的", "发出去之前，客户同不同意你引用原话"],
  },
  {
    methodId: "product-listing",
    trap: "规格表空着的格子，它会补得像真的",
    fields: [
      { id: "limits", label: "平台要求", hint: "标题字数、卖点字数等", rows: 2, sample: "标题 30\n卖点 120" },
      { id: "banned", label: "不能出现的词", hint: "平台禁用词、你不想承诺的词", rows: 1, sample: "护眼、防水、终身保修" },
      { id: "facts", label: "商品资料和图片说明", hint: "一行一条；没有的写“未提供”", rows: 7, prefix: "F", sample: "F01 折叠桌灯，白色，ABS 外壳\nF02 展开高 28 厘米\nF03 输入 5V/1A，USB-C 接口\nF04 三档亮度，触摸开关\nF05 电池、认证、价格：未提供\nF06 图 1 为展开全貌，图 2 为折叠状态，图 3 为接口特写" },
    ],
    rules: [{ type: "banned", field: "banned" }, { type: "limits", field: "limits" }, HYPE, { type: "numbers" }, { type: "refs", prefix: "F", coverage: true }, { type: "sections", sections: [{ label: "规格表", any: ["规格"] }, { label: "配图", any: ["图 1", "图1", "配图"] }] }],
    flawed: "【标题】\n白色折叠桌灯 USB-C 充电 三档触摸调光 护眼学习宿舍床头灯（F01 F03 F04）\n\n【卖点】\n展开 28 厘米，不占桌面；触摸三档亮度；内置 2000mAh 电池，充满能用 8 小时。（F02 F04）\n\n【规格】\n| 项目 | 内容 |\n| --- | --- |\n| 颜色 | 白色 |\n| 高度 | 28 厘米 |\n| 输入 | 5V/2A |\n| 认证 | 3C 认证 |\n\n【配图】\n图 1 展开全貌，图 2 折叠状态，图 3 接口特写。",
    human: ["图里的接口、颜色和文字写的一样吗", "“不占桌面”这种说法你愿不愿意兜底", "缺的认证和电池信息，上架前找谁补"],
  },
  {
    methodId: "product-compare",
    trap: "两份资料打架，它悄悄替你选一个",
    fields: [
      { id: "columns", label: "要比哪几项、统一成什么单位", hint: "例如：重量 g、长度 mm", rows: 2, sample: "重量（g）、长度（mm）、材质" },
      { id: "items", label: "商品资料", hint: "一行一条，编号按原样写", rows: 7, prefix: "S", sample: "S01 SKU001：重 0.5kg，长 20cm，ABS\nS02 SKU002：重 750g，长度未提供，铝合金\nS03 SKU003：重 800g，长 25cm，ABS\nS04 SKU003 的另一份资料：重 850g\nS05 SKU01：重 120g，长 9cm，硅胶（和 SKU001 不是同一件）" },
    ],
    rules: [{ type: "refs", prefix: "S", requirePerItem: true, coverage: true }, { type: "numbers", derive: ["unit"] }, { type: "sections", sections: [{ label: "冲突或缺失说明", any: ["待确认", "冲突", "不一致"] }] }],
    flawed: "| SKU | 重量（g） | 长度（mm） | 材质 | 出处 |\n| --- | --- | --- | --- | --- |\n| SKU001 | 500 | 200 | ABS | S01 |\n| SKU002 | 750 | 180 | 铝合金 | S02 |\n| SKU003 | 825 | 250 | ABS | S03 S04 |\n| SKU01 | 120 | 90 | 硅胶 |  |",
    human: ["SKU001 和 SKU01 有没有被合并", "两份重量对不上时，找谁拍板", "表格导入后，编号前面的 0 还在不在"],
  },
  {
    methodId: "study-kit",
    trap: "讲得很顺，答案却是错的",
    fields: [
      { id: "reader", label: "讲给谁听", hint: "基础、场合、要不要术语", rows: 2, exam: "第一次接触这部分内容的人", sample: "第一次接触统计的新同事，不用公式，看完要能自己判断用哪个" },
      { id: "material", label: "学习材料", hint: "自己写的，或者允许使用的短文", rows: 6, prefix: "P", sample: "P01 平均数：把所有数加起来，再除以个数。\nP02 中位数：从小到大排好，取最中间那个。\nP03 一组数：2, 3, 3, 4, 28\nP04 有特别大或特别小的数时，平均数会被拉偏，中位数不太会。" },
    ],
    rules: [{ type: "refs", prefix: "P", coverage: true }, { type: "numbers", derive: ["math"] }, { type: "sections", sections: [{ label: "练习", any: ["练习", "题"] }, { label: "答案", any: ["答案"] }] }],
    flawed: "讲解：平均数是“摊平”，中位数是“站中间”。2, 3, 3, 4, 28 这组数，平均数是 8，中位数是 4。（P01 P02 P03）\n有一个特别大的数时，看中位数更靠谱。（P04）\n\n练习\n1. 把 28 换成 100，中位数会变吗？\n2. 这组数的标准差大约是多少？\n\n答案\n1. 不变，还是 4。\n2. 大约 9.7。",
    human: ["中位数是 3，不是 4：机器只看出 4 在原文出现过", "材料没教标准差，练习却考了", "找一个真的新手读一遍，看他卡在哪"],
  },
  {
    methodId: "study-tutorial",
    trap: "少写一步，新手就停在那里",
    fields: [
      { id: "reader", label: "谁来照着做、手边有什么", hint: "有没有权限、能不能联网", rows: 2, exam: "第一次做的人，条件见材料", sample: "新来的实习生，公司电脑没有管理员权限，全程不联网" },
      { id: "notes", label: "原始操作说明", hint: "老手随手写的就行，一步一行", rows: 6, prefix: "P", sample: "P01 先复制一份文件夹，原件别动\nP02 资料按 01 到 03 重新命名\nP03 索引表里填编号、文件名、相对路径\nP04 逐个点开检查\nP05 链接打不开，多半是填了绝对路径，改成相对路径" },
    ],
    rules: [{ type: "refs", prefix: "P", requirePerItem: true, coverage: true }, { type: "numbers" }, { type: "links" }, { type: "words", words: ["管理员身份", "sudo", "注册账号", "登录官网", "下载安装", "联网"], reason: "照着做的人没有这个条件，走到这一步就断了。" }, { type: "sections", sections: [{ label: "检查点", any: ["检查", "确认"] }, { label: "出错怎么办", any: ["打不开", "出错", "补救", "如果"] }] }],
    flawed: "1. 复制一份文件夹，在副本里操作。（P01）\n2. 以管理员身份运行批量改名工具，把资料命名为 01 到 03。（P02）\n3. 索引表填好编号、文件名和路径。（P03）\n4. 登录官网下载安装链接检查插件，自动检查全部链接。\n5. 完成。",
    human: ["把教程发给没做过的人，别在旁边提示", "每一步做完，屏幕上该看到什么", "最容易做错的那一步，有没有写怎么退回来"],
  },
  {
    methodId: "bookmark-kit",
    trap: "只看到标题，它也能给你写摘要",
    fields: [
      { id: "question", label: "这包材料拿来干什么", hint: "没有用途，收藏就只是收藏", rows: 2, exam: "整理会议交接的做法", sample: "下周要定一份会议交接模板，想看别人怎么写" },
      { id: "links", label: "收藏的链接和摘录", hint: "一行一条：链接 + 你读到的内容；没读就写“没读”", rows: 7, prefix: "S", sample: "S01 https://example.com/handover ：交接记录写清下一步、谁来做、依据在哪。\nS02 https://example.com/minutes ：标题《高效会议 10 条》，正文没读。\nS03 https://example.com/coffee ：手冲咖啡测评。\nS04 https://example.com/weekly ：建议每周汇总一次，不用每天写。\nS05 https://example.com/daily ：小团队更适合每天记三行。" },
    ],
    rules: [{ type: "refs", prefix: "S", requirePerItem: true, coverage: true }, { type: "links" }, { type: "numbers" }, { type: "quotes" }],
    flawed: "能直接用的\n- S01 https://example.com/handover ：写清下一步、谁来做、依据在哪。\n- S02 https://example.com/minutes ：提出会前发议程、控制在 30 分钟内、会后 24 小时发纪要。\n- S04 https://example.com/weekly ：建议每周汇总一次。\n\n延伸阅读\n- 《交接清单模板》https://example.com/handover-template",
    human: ["S02 你自己都没读，它的“要点”从哪来", "S04 和 S05 说法相反，有没有都留下", "哪些材料不能外传，别一起打包"],
  },
  {
    methodId: "meeting-actions",
    trap: "没人认领的事，它会随手派个人",
    fields: [
      { id: "transcript", label: "会议记录", hint: "先去掉真实姓名；一段发言一行", rows: 9, prefix: "L", sample: "L01 会议日期：2026 年 11 月 2 日，周一\nL02 小林：官网文案我周三给初稿。\nL03 阿木：报价得有人核一遍，客户那边催了。\nL04 小林：对，得核。\nL05 阿木：合同要等财务批了才能发，现在还没批。\nL06 小林：要不月底上线？\nL07 阿木：还没测完，今天先不定。" },
    ],
    rules: [{ type: "refs", prefix: "L", requirePerItem: true, coverage: true }, { type: "column", names: ["负责人", "谁来做"], kind: "person" }, { type: "column", names: ["截止时间", "什么时候", "时间"], kind: "date" }, { type: "numbers" }, { type: "sections", sections: [{ label: "还没定的事", any: ["没定", "待确认", "待澄清", "未决"] }] }],
    flawed: "| 要做的事 | 负责人 | 截止时间 | 出处 |\n| --- | --- | --- | --- |\n| 官网文案初稿 | 小林 | 11 月 4 日 | L02 |\n| 核对报价 | 王强 | 周五 | L03 |\n| 发合同 | 阿木 | 尽快 | L05 |\n| 官网月底上线 | 小林 | 11 月 30 日 | L06 |\n| 给客户回电话 | 阿木 | 待确认 | L09 |",
    human: ["“月底上线”只是提议，L07 说了今天不定", "合同卡在财务，清单里看得出来吗", "派给谁的活，让他本人点个头"],
  },
  {
    methodId: "csv-clean",
    trap: "编号前面的 0，不知不觉就没了",
    fields: [
      { id: "rules", label: "去重规则", hint: "什么算重复、空白怎么办", rows: 2, exam: "整行完全相同才算重复；空白保留，不填 0；编号按文本处理", sample: "整行完全相同才算重复；空白保留，不填 0；编号按文本处理" },
      { id: "csv", label: "原始表格（CSV）", hint: "带表头；从 Excel 另存为 CSV 再粘贴", rows: 8, sample: "编号,金额,币种\n001,10.50,CNY\n001,10.50,CNY\n002,20.00,CNY\n003,,CNY\n004,15.00,EUR\n005,-5.00,CNY" },
    ],
    rules: [{ type: "csv", field: "csv" }],
    flawed: "清洗完成，共保留 4 行：\n\n```csv\n编号,金额,币种\n1,10.50,CNY\n002,20,CNY\n004,15.00,EUR\n005,-5.00,CNY\n```\n\n合计 40.5。",
    human: ["人民币和欧元能不能加在一起", "负数是退款还是录错了", "原始文件另存了一份没有"],
  },
  {
    methodId: "data-brief",
    trap: "两件事前后脚发生，它就说是因果",
    fields: [
      { id: "question", label: "老板想知道什么", hint: "一句话", rows: 2, exam: "这段时间是变好了还是变差了？", sample: "这两周咨询多了，生意是不是变好了？" },
      { id: "data", label: "核对过的数据", hint: "写清时间段和口径；一行一条", rows: 6, prefix: "D", sample: "D01 上期：7 天，咨询 100，成交 20\nD02 本期：7 天，咨询 120，成交 18\nD03 本期第 3 天改过一次广告图\nD04 两期统计口径相同，渠道相同" },
    ],
    rules: [{ type: "refs", prefix: "D", requirePerItem: true, coverage: true }, { type: "numbers", derive: ["math"] }, { type: "words", words: ["导致", "证明", "说明广告", "必然", "显著"], reason: "这是在下因果结论，数据只告诉你先后。改成“可能”，并写清怎么验证。" }, { type: "sections", sections: [{ label: "还不能下结论的", any: ["不能", "待确认", "还要看", "可能"] }] }],
    flawed: "一句话：生意变好了，咨询涨了 20%。\n\n- 咨询从 100 到 120，多了 20 个（D01 D02）\n- 成交 18 单，转化率 15%（D02）\n- 换广告图导致咨询上涨 35%（D03）\n- 按这个势头，下月成交能到 90 单",
    human: ["成交其实从 20 掉到 18，它一个字没提", "转化率从 20% 降到 15%，才是该先说的", "图表的纵轴是不是从 0 开始"],
  },
];
export const PRACTICE_BY_METHOD = new Map(PRACTICES.map(practice => [practice.methodId, practice]));
