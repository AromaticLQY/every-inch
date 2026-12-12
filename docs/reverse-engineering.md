# 公开体验研究与融合映射

访问日期：2026-11-01。桌面 Chrome 固定视口约 1363 × 936。本轮只观察公开内容，没有注册、付款或复制第三方代码、品牌、数据库。原站窄屏、离线、图片失败及私有工作区未观察；不把推断写作实测。

## 证据轨迹

| 编号 | 公开页面与操作 | 观察到的事实 | 推断与取舍 |
|---|---|---|---|
| A1 | https://www.aibase.com/zh | 顶部导航区分产品库、资讯、MCP；首屏有新闻、商业工具和排行 | 入口覆盖面广，但本站不采用新闻与流量排行优先级 |
| A2 | https://app.aibase.com/zh → 输入 NotebookLM 并回车 | 搜索后出现分类、产品类型、推荐、语言筛选及结果数；清楚区分目录和详情 | 保留受控条件，本站条件改为具体任务、材料与约束，并入 URL |
| A3 | https://app.aibase.com/zh/details/25713 | 有面包屑、分类、标签、官网入口、介绍、替代品和相关报道 | 互链值得保留；页面介绍和其他日期信息并不等于当前有效能力，本站主张必须标来源与核验状态 |
| A4 | https://mcp.aibase.com/zh → MCP 教程与实践 | 案例目录将能力和教程连接 | 本站发现内容必须关联具体任务和可试方法 |
| A5 | https://mcp.aibase.com/zh/server/doc/1920733777552465921 | 教学文章包含所需英文材料、工作流程、分步说明、截图和产物链接 | 适配成材料、步骤、检查点和失败补救；不复制长文、截图或“效率提升”等宣称。证据图：`evidence/aibase-teaching.jpg` |
| F1 | https://www.futurepedia.io/ | 页面描述角色、目标、限制与计划，另有公开目录与工作流入口 | 本站保留可跳过条件，核心方法阅读不以注册为前提 |
| F2 | https://www.futurepedia.io/discover | 搜索、Trending/Popular/New、Verified 和分类控件；Details 与 Visit 分离 | 本站保留了解方案和实际开始两种动作，不沿用通用评分与热度排序 |
| F3 | 同一目录输入 NotebookLM | 当时返回 0 个结果，有 Clear search / Reset filters；重置可回到原列表 | 无结果保留条件，并给可操作的放宽入口；不将此结果解读为产品不存在 |
| F4 | /tool/claude | 有更新时间、用途摘要、价格、适用人群、能力与教学视频 | 采用事实/主张/实测分栏；本站不搬外站的价格、分数或“Verified”作为自己的实测 |
| F5 | https://www.futurepedia.io/workflows → Analyst | 角色筛选后显示 Data Analysis & Reporting、Market Research Deep Dive 两项；卡片有耗时、难度、步骤摘要、工具与提示词数量 | 保留任务步骤、工具角色与可复制材料；估计耗时与实测效率分别记录 |
| F6 | 首次打开 Data Analysis & Reporting 的 View Workflow | 出现四步预览、目标、工具对应关系和 Use Workflow；Use Workflow 跳到登录页 | 仅验证公开预览，未进入执行；不能声称跑过它的工作流 |
| F7 | 再次打开同一预览 | 出现注册限制弹层；未继续登录或绕过 | 访问限制如实记录，后续内容未观察。截图：`evidence/futurepedia-workflow.jpg` |

截图仅用于研究证据，不是本站产品资产。表格记录的是可见页面行为，不保证参考站所述功能、价格或第三方产品事实正确。没有运行 REA CLI；采用证据—状态—合同—实现—复核流程。

## 固定字段的融合映射

| 来源产品与功能 | 原用户问题 | 保留/改造/舍弃 | 本站组件 | 数据实体 | 路由与交互 | 可验证验收 |
|---|---|---|---|---|---|---|
| AIBase 分类检索（A2） | 如何缩小范围 | 改造 | MethodFilters | scenario/task/constraint | `/methods` GET 查询 | 刷新、返回保留条件，结果一致 |
| AIBase/Futurepedia 搜索（A2/F2/F3） | 不知道具体工具名 | 改造 | GlobalSearch | tasks/methods/products | `/search?q=` | 中文任务词可命中、空结果可重置 |
| AIBase 产品详情（A3） | 工具适合什么 | 改造 | ProductProfile | products/versions/claims | `/tools/[slug]` | 官方主张与本站实测分开显示 |
| AIBase 相关报道（A3） | 新能力能如何使用 | 改造 | ActionableUpdate | source_items/content/tasks | `/discover/[slug]` | 来源和日期可回溯，链接具体任务 |
| Futurepedia 角色/目标（F1） | 怎样选条件 | 改造 | TaskContext | tasks/constraints | `/methods` 可选筛选 | 无注册、无长问卷即可阅读 |
| Futurepedia 工作流（F5/F6） | 如何组合工具 | 改造 | WorkflowSteps | workflow_versions/steps | `/stacks/[slug]` | 每步输入、操作、输出与检查可读 |
| AIBase 教程（A5） | 怎样照着做 | 改造 | MethodDetail/CopyButton | method/skill/source_claim | `/methods/[slug]` | 完整模板可复制，关键断言有出处或未验证标记 |
| Futurepedia Save（F2/F5） | 如何以后继续 | 改造；未观察其登录后实现 | PersonalArea | saved_items/personal_trials | `/me/saved`、`/me/trials` | 本地和云端明确区分，版本与状态持久保存 |
| 外站通用评分/排行（A1/F4） | 如何判断好坏 | 舍弃 | 不采用 | 不导入外站总分 | 无全站赢家页 | 不把通用分数当任务证据 |
| 本站原创任务评测 | 同一任务哪个更合适 | 新增，无对应原站实测证据 | EvaluationCompare | suites/cases/runs/evidence/reviews | `/evaluations`、`/compare` | 2–4 对象同协议、硬门槛优先、缺评分为 null |

## 本轮实现边界

复用 Next.js、React、TypeScript 及可追溯旧内容思路，独立编写新界面与新后端；不继承旧版逐代覆盖的 CSS。真实产品评测没有账号或付费授权时保持待测。原创 fixture 验证软件流程；本地 Python CSV 配方的实际运行单独留证，不冒充聊天产品或人工体验评测。
