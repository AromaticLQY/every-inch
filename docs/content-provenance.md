# 种子内容与出处边界

## 本次实际准备

- 4 个场景、11 个具体任务、11 套编辑方法和 11 个版本化评测协议。
- 18 个真实产品或本地配方候选，28 条来源注册记录（2026-12-13 补了五个国产工具）。
- 每个任务 5 份不同的原创合成测试包；运行次数仍为 0，除非运行库中另有真实记录。
- `fixtures/csv/` 提供 5 份冻结的 CSV 与精确预期文件。与每个输入、输出对应的 SHA-256、行数、缺失与重复规则位于 `manifest.json`。
- 两条“发现”内容是来源清晰的长期使用提示，不伪装成产品刚发布的新闻。

- 25 张对比图（`content/boards.ts`，24 张分数图、1 张“有没有”的表）都抄自场景里已登记的外部测评或说明，2026-12-14 整理。两处是我们算的，图下面写明了：SuperCLUE 数据分析第八名的 16 分，按原文“最高最低差 72 分”倒推；查资料里“加起来再乘 100”的那张。星级和“强、好、一般、弱”按档次画柱子。

- **大样本盲测**（`content/arena.data.ts`，`npm run data:arena` 生成，2026-12-15 取）：来自 Arena（原 LMArena）放在 Hugging Face 的 [leaderboard-dataset](https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset)，许可 CC BY 4.0。我们只留每家最好的四款和总榜前四十，把公司名换成中文产品名，按误差重算名次；分数、误差、票数没动。文字、联网、读文件用的是去掉篇幅和排版影响的子集。“办公任务”来自 `agent_capability`，不是投票。没用 `search_factuality`，因为没找到它的说明。
- **盲测的往期**（`content/arena.history.ts`）：同一个数据集的 `full` 部分，每项每月取最后一期，最多 12 个月，每家只留分最高的一款。“查资料”“读文件”开得晚，不满一年；“办公任务”不是投票，只看名次，不画走势。每期分数的零点会挪，所以“盲选被选中几次”只在同一期里算，从不拿两期的分数相减。
- **“自己测一遍”的题**（`content/blind.ts`）：七道，材料是我们编的。番茄工作法那道的答案是常识性事实，用来提醒人去点出处。
- **接口价和上下文长度**：[models.dev](https://models.dev/)，MIT 许可。按型号名对，对不上的留空。
- **没有用 Artificial Analysis 的数字**：条款不许转载，也不许用来做同类网站。只在 `/method` 放了链接。
- **赚钱的 13 条路**（`content/ways.ts`）：名单和数字整理自希平 2026-12-13 的[文章](https://x.com/xiping_ai/status/2131948044471935445)，用自己的话重写，数字都是当事人自己晒的，没有核实。没抄年龄、学历、家庭。“难在哪”和“第一步”是我们写的。代充和中转站的条款依据：[OpenAI 服务协议](https://openai.com/policies/services-agreement/)、[Anthropic 条款](https://www.anthropic.com/legal)。

所有方法默认未验证，`testedAt:null`。编辑写出的输入/输出样例只说明期望格式，不代表参评产品已经产生该结果。时间字段是编辑给的试用预算，不是实测耗时。产品价格只有写着核对日期的才核过，其余标“未核验”，不把未知当作免费。

## 实际检索/打开的一手参考

2026-11-01 通过公开检索核对官方帮助入口与说明，并实际打开 Python CSV、Karakeep 文档与 LibreOffice CSV 导入导出页。以下是对来源的简述，不是本网站的产品实测成绩：

| 来源 | 用于支持什么 | 不能支持什么 |
| --- | --- | --- |
| [OpenAI 文件帮助](https://help.openai.com/en/articles/8555545-uploading-files-and-audio-to-chatgpt) | 官方存在文件/音频上传说明 | 当前账号免费额度、具体任务质量、地区可用性 |
| [Claude 文件帮助](https://support.claude.com/en/articles/8241126-upload-files-to-claude) | 对话与项目中的文档输入说明 | 当前产品版本的本次任务表现 |
| [Kimi 能力帮助](https://www.kimi.com/help/others/capability) | 官方能力介绍入口 | 本次提案工作流已跑通 |
| [Gemini 文件帮助](https://support.google.com/gemini/answer/14903178) | 文件分析的官方说明 | 同名 API 与浏览器产品等效 |
| [Notion 导出帮助](https://www.notion.com/help/export-your-content) | 导出路径和格式限制的说明 | 任何其他工具可以无损读取导出文件 |
| [飞书下载表格](https://www.feishu.cn/hc/zh-CN/articles/108206853774) | 导出受组织权限影响 | 用户已获下载权限 |
| [Canva 模板帮助](https://www.canva.com/help/use-templates/) | 模板创作流程说明 | 商品主体一致性或交付可用性已通过 |
| [Adobe Express 教程](https://www.adobe.com/express/learn/tutorials) | 官方内容创作教程入口 | 免费额度或具体输出质量 |
| [Napkin 导出帮助](https://help.napkin.ai/en/articles/15924383-visuals-export-png-svg-ppt-or-pdf) | 官方列出的导出格式 | 任意套餐均能使用所有导出格式 |
| [Karakeep 文档](https://docs.karakeep.com/) | 收藏、列表、扩展与可选 AI 处理的官方介绍 | 当前安装环境已配置或已连接 AI |
| [Python CSV](https://docs.python.org/3/library/csv.html) | CSV 读写、字典行、默认保留字符串的契约 | 任意来源脚本安全，或模型能正确算数 |
| [LibreOffice CSV 帮助](https://help.libreoffice.org/latest/en-US/text/scalc/guide/csv_files.html) | 导入分隔符、字段类型、只导出当前表等限制 | 本机版本、语言、宏与权限已验证 |

来源的 `public_reference_checked` 只表示本轮查到了一手公开参考，不表示已经登录或试用了产品。其余来源明确保留 `manual_check_required`。全部来源先采用链接与自行撰写的必要摘要；`reference_only` 不授权整站抓取、全文转载、品牌素材复用或脚本自动运行。

## 数据进入评测的规则

`src/lib/catalog-validation.ts` 校验方法的十项内容、步骤数量、引用关系和评测权重。关键断言缺来源且没有标未验证时拒绝；`scripts/validate.ts` 每次构建都故意注入一个裸断言，证明负例会被拒绝。

真实运行在数据库中另存。来源文档、原创样例、fixture 回放和产品真实运行不能混用。未知评分保持空值，未执行人工基线就不计算省时比例。用户反馈也不直接变成正式基准。
