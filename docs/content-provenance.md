# 种子内容与出处边界

## 本次实际准备

- 4 个场景、11 个具体任务、11 套编辑方法和 11 个版本化评测协议。
- 29 个真实产品或本地配方候选，99 条来源注册记录（2026-12-13 补了五个国产工具，2026-12-15 又收了 11 个）。
- 价格和使用条件（2026-12-15）：29 个工具的价格都有核对日期和出处。国内几家优先看官网会员页；官网打不开或要登录的，看苹果应用商店里厂商自己填的标价，来源记为第 1 级，安卓和网页可能不一样。“能不能商用”和“材料安全”只写亲眼读到的协议条款，旁边附原文链接；没读到的写明“没读到”，不猜。
- 每个任务 5 份不同的原创合成测试包；运行次数仍为 0，除非运行库中另有真实记录。
- `fixtures/csv/` 提供 5 份冻结的 CSV 与精确预期文件。与每个输入、输出对应的 SHA-256、行数、缺失与重复规则位于 `manifest.json`。
- 两条“发现”内容是来源清晰的长期使用提示，不伪装成产品刚发布的新闻。

- 25 张对比图（`content/boards.ts`，24 张分数图、1 张“有没有”的表）都抄自场景里已登记的外部测评或说明，2026-12-14 整理。两处是我们算的，图下面写明了：SuperCLUE 数据分析第八名的 16 分，按原文“最高最低差 72 分”倒推；查资料里“加起来再乘 100”的那张。星级和“强、好、一般、弱”按档次画柱子。

- **大样本盲测**（`content/arena.data.ts`，`npm run data:arena` 生成，2026-12-28 取）：来自 Arena（原 LMArena）放在 Hugging Face 的 [leaderboard-dataset](https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset)，许可 CC BY 4.0。我们只留每家最好的四款和总榜前四十，把公司名换成中文产品名，按误差重算名次；分数、误差、票数没动。文字、联网、读文件用的是去掉篇幅和排版影响的子集。“办公任务”来自 `agent_capability`，不是投票。没用 `search_factuality`，因为没找到它的说明。
- **盲测的往期**（`content/arena.history.ts`）：同一个数据集的 `full` 部分，每项每月取最后一期，最多 12 个月，每家只留分最高的一款。“查资料”“读文件”开得晚，不满一年；“办公任务”不是投票，只看名次，不画走势。每期分数的零点会挪，所以“盲选被选中几次”只在同一期里算，从不拿两期的分数相减。
- **方法页的“用哪个 AI”**（`content/kits.ts` 的 `METHOD_KITS`，`src/lib/method-picks.ts`）：每一步要哪种本事是我们定的，名字按对应那项盲测算，分不出高下的都列；协议没读到的往后放。这是按底子推的，我们没拿这 11 件事逐个测过。
- **同题实测的题**（`scripts/lab/tasks.ts`，不进网站）：两道，人名、公司、订单都是编的，坑是故意埋的，标准答案能从题里逐条数出来。走阿里云百炼的官方接口发题，每家条件一样：新对话、只发这道题、打开思考、别的用默认。接口里的型号和 App 免费版不一定是同一个，以后放结果时要写明。
- **接口价和上下文长度**：[models.dev](https://models.dev/)，MIT 许可。按型号名对，对不上的留空。
- **型号库的考试分**（`content/models.data.ts`，`npm run data:models` 生成，2026-12-28 取）：Epoch AI 的数据包，许可 CC BY 4.0，署名写作 Epoch AI, ‘Capabilities & benchmarking’, [epoch.ai/benchmarks](https://epoch.ai/benchmarks)。用它的综合指数和它自己跑的五套考试（第五套是看照片挑错，2026-12-27 加的）：GPQA Diamond（研究生理科题）、FrontierMath 1–3 级（难数学题）、SimpleQA Verified（冷知识）、[MirrorCode](https://epoch.ai/benchmarks/mirrorcode)（写整个程序，2026-12-20 加）。别家报来、Epoch 转引的成绩（文件名带 `_external`）不用。同一款开了几个思考档位的，取考得最好的那档，页面上写明是哪档。
- **编造率**：Vectara 的 [hallucination-leaderboard](https://github.com/vectara/hallucination-leaderboard)，Apache 2.0。名字对不上的不收，脚本会把没对上的列出来。
- **“看懂 AI”的结论**（`src/lib/notes.ts`）：句子里的数都是从上面几份数据现算的，数据一换，话跟着变。结论的方向（比如“问一句代码，各家差得不多”）由 `tests/models.test.ts` 核对，数据不再支持时测试会失败，要改说法。论文和外部文章只给链接。
- **开源工具**（`content/oss.ts`、`content/oss.data.ts`）：“做什么、要什么配置、要留神什么”是 2026-12-27 读各项目的 README 和许可证原文后，用自己的话写的，没有抄原文，也没有逐个装过。收藏数、最近一版、更新日期来自 GitHub 公开的搜索接口和版本订阅，`npm run data:oss` 更新；仓库改名、归档或变成复制品，脚本会停下来说。README 没写要不要显卡的，页面照写“没写”。
- **能装在自己电脑上的模型**（`content/local.ts`、`content/local.data.ts`，2026-12-28 取）：文件多大来自 Hugging Face 和魔搭公开的文件列表；许可证读的是各模型自己的页面。“占多少”是文件大小乘 1.2，办法来自 Hugging Face 的[估算说明](https://huggingface.co/docs/accelerate/main/en/usage_guides/model_size_estimator)；给系统留 4 GB 是我们自己估的，页面上写明了。分数用型号库里 Epoch AI 的综合考试，没人公开考过的单放一排，不估。我们没有逐款装过。
- **新加的八件事**（`content/picks/` 里的 code、poster、video、meeting、contract、translate、resume、homework）：结论优先用对得上的盲测；盲测没考到的，用能打开原文的测评和研究，每份都写了怎么测的、要打什么折扣。
- **能下载的四份数据**（`src/lib/exports.ts`）：Arena 和 Epoch 是 CC BY 4.0，Vectara 是 Apache 2.0，models.dev 是 MIT，都允许转载，条件是署名；署名写在下载页上，JSON 里也带着。单篇测评的分数没放进去：那些文章没有写明能转载。
- **“最近变化”里 2026-12-28 新写的四条**（`content/catalog.ts`）：读的是 [Anthropic](https://www.anthropic.com/news/claude-sonnet-5-6)、[Kimi](https://www.kimi.com/en/blog/kimi-k3-2-flash)、[ChatGPT](https://help.openai.com/en/articles/6825453-chatgpt-release-notes) 和 [DeepSeek](https://api-docs.deepseek.com/zh-cn/updates/) 的官方说明，原文没写的就写“没写”。“这个月新出的”由 `src/lib/fresh.ts` 从型号库现算。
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
