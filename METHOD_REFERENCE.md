# AI 树莓派 · 重构提示词 v3.0（完整产品版）

> 使用说明：全文粘贴给 AI 编程 agent（Codex / Claude Code / Meta AI）即可执行。v3.0 相对 v2.0 的升级：**从练手项目升级为完整产品**，新增两个与前后端同级的子系统——第 5 章「信源系统」、第 6 章「垂直评测系统」。执行顺序：第 5 章信源注册表 → 第 6 章跑通 1 份评测报告 → 第 4 章数据模型 → 第 9 章前端 → 第 11 章种子内容 → 第 13 章验收。不要跳步。

---

## 0. 一句话定义

中文职场人的 AI 用法基础设施：**任务入口 + 实测方法库 + 垂直场景评测**。

Slogan：把 AI 用进你已经在做的工作。好方法，经得起动手试。

完整产品的信任公式：**每句话有出处（信源系统）+ 每套做法有人真跑过（评测系统）**。这是与所有导航站、资讯站的根本区别。

---

## 1. 背景与定位

- 这是一个**完整产品**，不是练手 demo。愿景是做中文世界"AI 怎么用进工作"的可信基础设施。分阶段交付（见 3.2），但每一阶段交付的都是完整可用的产品切片，不是半成品。
- 现有一个旧版本（Vercel 部署，Codex 许愿式编程产物，代码一团糟）。本次是**全新仓库重写，不修旧代码**。保留旧站的信息架构思路（任务出发、方法卡、工作台概念）和方法库里可用的内容（按第 10 节规范重写）。
- **核心差异化（不许丢）**：
  1. 任务出发，不做工具导航、不做资讯流、不做榜单。
  2. **信源完整**：每一个关键断言都能追溯到出处（第 5 章）。
  3. **垂直评测**：每一套推荐的方法，都有按垂直场景跑过的评测报告（第 6 章）。这是产品最重要的护城河，也是内容生产的主流程。

---

## 2. 用户与核心旅程

- 用户：中国大陆中文职场人，想用 AI 提效但没时间折腾工具。第一批种子用户：私域/内容运营人群；随后扩展到求职/教育、数据分析等垂直。
- 核心旅程（所有设计服务这条旅程，偏离它的功能砍掉）：

  **选任务（首页）→ 读方法（方法卡）→ 看评测证据（这套做法真跑过吗）→ 动手（照着步骤做）→ 反馈（我试了，行/不行）→ 回来（每周更新流）**

---

## 3. 系统架构

### 3.1 分层总览

```
┌──────────────────────────────────────────────────────────┐
│ 表现层：Next.js App Router（SSG），移动端优先              │
├──────────────────────────────────────────────────────────┤
│ 内容服务层：lib/content.ts                                │
│   统一读取接口（getTasks/getMethods/getTools/             │
│   getEvaluations/getSources/…）                           │
│   Phase1：读 content/ 目录 Markdown+JSON                  │
│   Phase2：读 PostgreSQL（页面代码不动，只换这一层）         │
├──────────────────────────────────────────────────────────┤
│ 数据层 Phase1：content/（git 管理，构建时 zod 校验）        │
│   tasks/ tools/ methods/ evaluations/ sources/ changelog  │
│ 数据层 Phase2：PostgreSQL（Supabase/Neon）+ 管理后台        │
├──────────────────────────────────────────────────────────┤
│ 后端 API（Phase2）：Next.js Route Handlers，/api/v1 REST   │
├──────────────────────────────────────────────────────────┤
│ 子系统A · 信源系统（第 5 章）：信源注册表 + 断言-出处绑定    │
│ 子系统B · 评测系统（第 6 章）：评测 SOP + 评测报告 + 重测触发│
├──────────────────────────────────────────────────────────┤
│ 部署：Vercel（前端 + API 同构）                            │
└──────────────────────────────────────────────────────────┘
```

关键约束：**页面永远只调 `lib/content.ts`，不直连文件、不直连 DB。** Phase1 → Phase2 只换这一层实现。

### 3.2 阶段规划（完整产品的分阶段交付）

- **Phase 1（本次）**：任务入口 + 方法卡 + 工具库 + **信源注册表（手动维护）** + **评测报告（至少 1 份完整样板 + 流程跑通）** + 本地收藏。上线即完整可用。
- **Phase 2**：PostgreSQL + 管理后台（选题→评测→写卡→复测的内容工作流）+ 轻账号（收藏同步 + "我试了"反馈）+ ISR。
- **Phase 3**：信源半自动采集（RSS/API 定时拉取 → 人工审核入库）+ 工作台（带材料拆步骤）+ 垂直扩展。
- 本次只做 Phase 1，但 Phase 2/3 的表结构、API、信源接入方式现在就要定好（第 4、5 章），代码留抽象层。

---

## 4. 后端详细设计

### 4.1 数据库表（PostgreSQL DDL）

Phase1 的 Markdown frontmatter 字段与下表一一对应，字段名保持一致。

```sql
-- 任务
CREATE TABLE tasks (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  vertical TEXT NOT NULL,       -- 所属垂直：content_ops / job_edu / data_analysis …
  difficulty TEXT,
  sort INT NOT NULL DEFAULT 0
);

-- 工具（配角，为方法卡服务）
CREATE TABLE tools (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  pricing TEXT,
  free_tier TEXT,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 方法卡（核心）
CREATE TABLE methods (
  id TEXT PRIMARY KEY,
  task_id TEXT NOT NULL REFERENCES tasks(id),
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  audience_fit TEXT NOT NULL,
  audience_not_fit TEXT NOT NULL,
  prerequisites JSONB NOT NULL,   -- {materials: [], tools: [], paid: []}
  steps JSONB NOT NULL,           -- [{title, detail}]
  why_this_combo TEXT NOT NULL,
  sample_materials JSONB,
  copyable_assets JSONB,          -- 提示词模板全文
  stuck_points JSONB,             -- [{problem, solution}]
  human_checklist TEXT[],
  alternatives JSONB,
  tested_at DATE,
  tested_versions JSONB,
  unverified TEXT[],
  source_links TEXT[],            -- 快捷出处（详情见 method_sources）
  difficulty TEXT NOT NULL,
  est_minutes INT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE method_tools (
  method_id TEXT NOT NULL REFERENCES methods(id) ON DELETE CASCADE,
  tool_id TEXT NOT NULL REFERENCES tools(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  PRIMARY KEY (method_id, tool_id)
);

-- ★ 信源注册表（第 5 章）
CREATE TABLE sources (
  id TEXT PRIMARY KEY,            -- 如 'src-anthropic-docs'
  name TEXT NOT NULL,
  type TEXT NOT NULL,             -- official | review | community | vendor | curator
  tier INT NOT NULL,              -- 可信度分级 0–4（见 5.1）
  url TEXT NOT NULL,
  ingest TEXT NOT NULL,           -- rss | api | repo | manual
  ingest_detail JSONB,            -- {feed_url} / {repo} / {api_endpoint}
  cadence TEXT,                   -- daily | weekly | on_release | manual
  verticals TEXT[],
  license_note TEXT,              -- 引用/转载的 license 说明
  last_checked TIMESTAMPTZ,
  active BOOLEAN DEFAULT true
);

-- ★ 断言-出处绑定：方法卡的每个关键断言 → 信源
CREATE TABLE method_sources (
  method_id TEXT NOT NULL REFERENCES methods(id) ON DELETE CASCADE,
  source_id TEXT NOT NULL REFERENCES sources(id),
  claim TEXT NOT NULL,            -- 被支撑的断言（一句话）
  PRIMARY KEY (method_id, source_id, claim)
);

-- ★ 评测报告（第 6 章，独立内容类型）
CREATE TABLE evaluations (
  id TEXT PRIMARY KEY,            -- 如 'eval-interview-proposal-001'
  method_id TEXT NOT NULL REFERENCES methods(id),
  method_snapshot JSONB NOT NULL, -- 评测时的方法卡快照（防事后改动）
  baseline JSONB NOT NULL,        -- {人工做法描述, 耗时分钟, 成本}
  sample_desc TEXT NOT NULL,      -- 样本说明（脱敏）
  versions JSONB NOT NULL,        -- {工具名: 版本}
  scores JSONB NOT NULL,          -- 六维打分 {完成度: {score, evidence}, …}
  stuck_log TEXT[],               -- 卡点实录
  verdict TEXT NOT NULL,          -- 推荐 / 谨慎推荐 / 不推荐
  verdict_reason TEXT NOT NULL,   -- 一句话结论
  evaluator TEXT NOT NULL,
  evaluated_at DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 实测记录（轻量复测打卡；完整评测走 evaluations 表）
CREATE TABLE test_records (
  id SERIAL PRIMARY KEY,
  method_id TEXT NOT NULL REFERENCES methods(id) ON DELETE CASCADE,
  tested_at DATE NOT NULL,
  versions JSONB NOT NULL,
  result TEXT NOT NULL,           -- 通过 / 部分失效 / 失效
  notes TEXT
);

-- 更新日志
CREATE TABLE changelog (
  id SERIAL PRIMARY KEY,
  date DATE NOT NULL,
  summary TEXT NOT NULL
);

-- ★ 用户反馈（Phase2：需要轻账号）
CREATE TABLE user_feedback (
  id SERIAL PRIMARY KEY,
  method_id TEXT NOT NULL REFERENCES methods(id),
  user_id TEXT NOT NULL,
  worked BOOLEAN NOT NULL,        -- 照着做是否成功
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### 4.2 API 端点（Phase2，`/api/v1`；Phase1 用 `lib/content.ts` 同名函数）

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | /api/v1/tasks?vertical=xxx | 任务列表（含方法数） |
| GET | /api/v1/tasks/:id | 任务详情 + 下属方法卡摘要 |
| GET | /api/v1/methods?task=xxx | 方法卡列表（摘要） |
| GET | /api/v1/methods/:id | 方法卡全文（含关联工具、断言出处、最新评测） |
| GET | /api/v1/methods/:id/evaluations | 该方法的所有评测报告 |
| GET | /api/v1/evaluations/:id | 评测报告全文 |
| GET | /api/v1/tools | 工具列表 |
| GET | /api/v1/tools/:id | 工具详情（含关联方法卡） |
| GET | /api/v1/sources | 信源注册表（公开部分） |
| GET | /api/v1/changelog | 更新流 |
| POST | /api/v1/feedback | "我试了"反馈（Phase2，需登录） |
| POST/PUT | /api/v1/admin/* | 管理后台，token 鉴权（Phase2） |

### 4.3 内容生产流（Phase1：文件即数据库）

```
content/
  tasks/*.md  tools/*.md  methods/*.md
  evaluations/*.md        # 评测报告
  sources.yaml            # 信源注册表（手动维护）
  methods/_template.md    # 方法卡空模板
  evaluations/_template.md# 评测报告空模板
  changelog.md
```

构建时 `lib/content.ts` 用 zod 校验全部内容，规则包括：
- 方法卡 10 项规范字段缺失 → 构建失败并打印缺项；
- **每个关键断言无出处绑定且未标「未验证」→ 构建失败**（信源完整性的机器检查）；
- 评测报告六维打分缺项 → 构建失败。

新增内容标准动作（写进 README）：复制模板 → 填空 → `npm run build` 看校验通过 → 提交。

### 4.4 管理后台（Phase2 设计）

内容工作流：选题（垂直×任务矩阵）→ 评测（走第 6 章 SOP）→ 写卡（模板+校验）→ 发布 → 复测提醒（90 天）。后台就是这条流水线的操作台：单用户 token 登录，不做多用户和审核流。

---

## 5. 信源系统设计（信任基础）

### 5.1 信源可信度分级

| 分级 | 含义 | 例子 |
|---|---|---|
| T0 | 官方一手 | 工具官方文档 / 更新日志 / GitHub releases |
| T1 | 编辑实测 | 我们自己的评测报告（第 6 章） |
| T2 | 权威第三方评测 | 知名评测媒体、学术 benchmark（注明方法） |
| T3 | 社区教程 | 博客、视频教程（需交叉验证） |
| T4 | 厂商自述 | 官网营销页、PR 稿（只能引用其声明，不能当事实） |

页面展示：方法卡的每个关键断言旁显示出处 badge（T0–T4 不同颜色）；T4 出处必须配文案「厂商自述，未独立验证」。

### 5.2 信源注册表（`content/sources.yaml`，手动维护，Phase3 半自动）

每个信源条目字段：`id / name / type / tier / url / ingest(rss|api|repo|manual) / ingest_detail / cadence / verticals[] / license_note / active`，与 `sources` 表一致。

**初始信源清单（示例，实施时逐个验证可访问性与 license，不可用的找同类替代）：**

| 信源 | 接入方式 | 覆盖 | 用途 |
|---|---|---|---|
| 工具官方文档与 changelog（OpenAI / Anthropic / Google / Kimi 等 docs） | manual/rss | 全垂直 | T0：能力有无、版本变化 |
| 核心工具的 GitHub releases | api | 全垂直 | T0：版本追踪，评测重测触发器 |
| 开源 awesome 清单（如 awesome-chatgpt-prompts 类仓库，CC0/MIT） | repo | 提示词资产 | 组合灵感、模板来源（遵守 license 并署名） |
| n8n 公开工作流模板库 | manual/api | 自动化组合 | 组合灵感（注意其使用条款） |
| Agent Skills 开源仓库（如 anthropics/skills 等） | repo | skills 配对 | T0/T1：skill 来源审查（查权限与行为） |
| Product Hunt / Hacker News | rss | 新工具发现 | 每周扫一遍，只收有真实用户讨论的 |
| Ben's Bites / The Rundown 等教程源 | rss/manual | 组合教程 | T3：写法参考 + 交叉验证 |
| 策展人清单（X / YouTube 上持续输出实测的博主，人工维护 10–20 人） | manual | 分垂直 | T3：新做法线索 |

### 5.3 开源信源逆向作业法（"直接逆向开源网站的信源"怎么落地）

遇到开源的竞品/工具站，按这四步逆向它的信源：

1. **找仓库**：GitHub 搜产品名 + "awesome" / 看官网页脚"Edit on GitHub" / 查 docs 仓库。
2. **看数据结构**：它是 Markdown 集合、JSON，还是数据库 dump？抄它的 schema 设计（字段命名、分类法）。
3. **看更新机制**：commit 频率、谁在维护、PR 合并标准——这就是它的"编辑 SOP"，照抄节奏。
4. **写导入脚本**（`scripts/import-source.ts`）：把它的公开数据转成我们的 `content/` 格式，**每条导入数据保留原始出处链接并遵守 license**（CC0/MIT 的署名，GPL 的传染性检查）。

Phase1 先手动跑通 1–2 个开源信源的导入；Phase3 再做定时拉取 + 人工审核入库。

### 5.4 断言-出处绑定规则（铁律）

- 方法卡里的每个关键断言（能力描述、效率数字、价格信息、版本特性）必须二选一：绑定 `method_sources` 出处，或标注「未验证」。
- 构建时机器检查（见 4.3）：裸断言（无出处、无「未验证」标注）→ 构建失败。
- 出处展示：断言旁小字 badge「来源：T0 官方文档」可点击跳转。

---

## 6. 垂直评测系统设计（产品最重要的护城河）

### 6.1 评测对象定义

**评测的永远是"完整做法"（= 一张方法卡：工具组合 + 流程 + 样本），不是单个工具，更不是基模。** 同一个模型放进不同产品、配上不同资料和权限，表现完全不同——所以评测报告必须绑定 `method_snapshot`（评测时的方法卡快照），方法卡后续改动不污染历史报告。

### 6.2 评测维度与打分（六维，每项 1–5 分 + 一句话证据）

| 维度 | 5 分标准 | 1 分标准 |
|---|---|---|
| 任务完成度 | 同一样本跑 3 次，3 次都产出"合格成果" | 跑不通，产出不可用 |
| 时间收益 | 含检查返工的总耗时，比人工基线省 50%+ | 比人工还慢 |
| 成本 | 免费层可完成一次任务 | 需付费订阅且单次成本高 |
| 稳定性 | 3 次结果一致可用 | 每次结果差异大、靠运气 |
| 上手门槛 | 新手照卡片独立走通，无需求助 | 每步都可能卡住 |
| 数据隐私 | 全本地处理或可脱敏 | 必须上传敏感原始数据到第三方 |

### 6.3 评测 SOP（八步，内容生产的主流程）

1. **选题**：从垂直×任务矩阵（见 6.5）里选，优先种子用户真实高频任务。
2. **定基线**：记录人工做法的耗时与成本（这是"省了多少"的分母，不许拍脑袋）。
3. **定样本**：准备脱敏真实材料（评测报告里说明样本构成，不放敏感原文）。
4. **定版本**：记录所有工具的精确版本号（`versions` 字段）。
5. **跑 3 遍**：同一份样本跑 3 次，记录每遍耗时、卡点、产出可用性。
6. **打分**：六维打分，每项配一句话证据（证据>分数）。
7. **写报告**：按 6.4 规范写 `content/evaluations/*.md`。
8. **关联发布**：方法卡引用该报告；工具版本变更（GitHub releases 监控）→ 触发重测提醒。

### 6.4 评测报告内容规范（独立内容类型）

1. 评测对象：方法卡标题 + 评测日期 + 工具版本快照
2. 基线：人工做法描述 + 耗时 + 成本
3. 样本说明（脱敏：什么类型材料、多大规模，不放原文）
4. 六维打分表（分数 + 一句话证据）
5. 卡点实录（跑 3 遍里真实卡住的地方）
6. 结论：推荐 / 谨慎推荐 / 不推荐 + 一句话理由
7. 评测人 + 日期

写作铁律：证据优先于观点；"不推荐"的报告同样有价值，不许只发好评。

### 6.5 垂直矩阵（第一期）

| 垂直 | 任务（对应方法卡） |
|---|---|
| content_ops（内容/私域运营） | 客户访谈整理成提案；会议纪要转行动清单 |
| job_edu（求职/教育） | 把收藏变成材料包 |
| data_analysis（数据分析） | 数据变成一页结论 |

Phase1 跑通 1 份完整评测报告（样板）+ 其余方法卡至少有轻量 `test_records`；Phase3 按矩阵扩展垂直。

### 6.6 用户反馈闭环（Phase2）

方法卡详情页加「我照着做了」按钮 → 用户选"成功/没成功" + 一句话 → 汇总显示「N 人验证可行 / M 人卡住」。这是评测系统的 UGC 延伸，也是产品的北极星指标（见第 14 章）。Phase1 预留组件位置，不实现提交。

### 6.7 版本追踪与重测触发

- `sources.yaml` 里 T0 的 GitHub releases 监控：核心工具发新版 → 管理后台（Phase2）/ 手动清单（Phase1）生成"待重测"任务。
- `tested_at` 超 90 天未复测 → 方法卡自动标黄「待复测」badge，不隐藏内容（诚实优先）。

---

## 7. 成熟产品逆向工程（逐个拆解：抄什么 / 不抄什么 / 怎么改造）

### 7.1 AITopic（aitopic.org）——抄「任务入口」

- **拆解**：首页不是工具列表，而是「写公众号 / 做小红书 / 开发网站 / 做短视频」等用途入口；点进去给完整步骤 + 工具组合 + 免费替代方案 + 可复制提示词 + 平台注意事项；另有资讯和工具教程做辅助。
- **抄**：首页信息架构（用途入口 → 做法页）；做法页的「步骤 + 组合 + 替代 + 提示词」四件套。
- **不抄**：它的资讯流部分。
- **改造**：它的「用途」对应我们的 Task 实体；做法页对应方法卡详情页，但按第 10 节规范补上「适合谁 / 卡住点 / 实测信息」。
- **信源逆向**：观察它的工具信息更新频率与出处标注方式，抄它的"新鲜度"机制。

### 7.2 知用派（zenrux.com）——抄「方法卡结构」

- **拆解**：以任务方案为单位（如会议纪要方案），一页内含：适合什么人、先做什么再做什么、为什么组合 ChatGPT + Kimi + Notion AI、常见失败点、可直接复制的模板、关联教程。
- **抄**：整套卡片信息结构，逐项映射到第 10 节的 10 项规范。
- **不抄**：它自述的效率数据（未验证，不引用不宣传）。
- **改造**：加上「实测日期 / 版本 / 未验证部分」+ 第 5 章的断言-出处绑定——这是它没有、我们必须有的差异点。

### 7.3 AIBase（aibase.com，厦门享联科技）——抄「工具↔教程互连」

- **拆解**：AI 产品库（分类/榜单）+ AI 新闻 + MCP 发现 + MCP 案例教程（如 Cursor/Trae + HowToCook 做私人厨师助手、纳米 AI + MCP 生成双语学习页、OpenMemory 共享记忆）。工具详情页链向教程，教程页链回工具。
- **抄**：双向互连机制（`method_tools` 表的 `role` 字段）；案例教程「组合 + 手把手」的写法。
- **不抄**：产品库 / 榜单 / 新闻（重资产流量逻辑，不做）。
- **改造**：工具页降级为配角——只服务方法卡，不独立运营；首页不给工具入口。
- **信源逆向**：它的 MCP 案例教程是最接近"发现全球能力→找到组合→教人使用"的公开样本，拆解它的案例结构（前置条件/步骤/效果）作为我们评测报告的参考。

### 7.4 Futurepedia ——抄「筛选维度 + 内容维护 SOP」

- **拆解**：按职业 / 目标 / 预算 / 熟练度推荐工具；有工具组合、职业工作流、实施指南、进度跟踪；编辑准则声明会测试工具、监测价格和模型变化、更新失效内容。
- **抄**：筛选思路（我们用「任务 × 难度 × 耗时」）；它的 editorial SOP 直接变成我们的内容维护流程（6.7）。
- **不抄**：工具导向的推荐逻辑（我们是任务导向）。
- **信源逆向**：它的编辑准则是公开的"编辑 SOP"样本，我们的第 6 章 SOP 要写得比它更具体（它只承诺"会测试"，我们公开六维打分和卡点实录）。

### 7.5 Ben's Bites ——抄「组合教程叙事」

- **拆解**：教程目录里有 Apify + Claude + Zapier 产品评价分析、多工具组合做短片——「发现没人注意的搭配」式内容。
- **抄**：「为什么是这个组合」的写作方法（第 10 节第 5 项的灵感来源）。
- **不抄**：newsletter 形态。

### 7.6 Way to AGI ——抄「分类法思路」

- **抄**：知识库大类组织方式。不抄：飞书 wiki 形态和「学 AI」定位（我们是「用 AI 干活」）。

---

## 8. 对标拼接逻辑（拼成一个产品，不是弗兰肯斯坦）

### 8.1 拼接总图

- **皮（用户第一眼）** = AITopic：任务入口首页。
- **骨（核心内容）** = 知用派：方法卡结构（+ 我们的实测信息与出处绑定）。
- **血（连接组织）** = AIBase：工具 ↔ 方法双向互连。
- **魂（持续可信）** = Futurepedia：编辑 SOP（实测 / 复测 / 失效更新）。
- **证（差异化）** = 自研：垂直评测系统（第 6 章）——对标产品都没有完整做透的部分。
- **源（信任基础）** = 自研：信源系统（第 5 章）。
- **笔（写作方法）** = Ben's Bites：组合逻辑叙事。

### 8.2 元素映射表（每个对标元素必须能在这个表里找到落点，找不到的不许做）

| 对标元素 | 落到我们产品的哪里 |
|---|---|
| AITopic 用途入口 | 首页任务入口 + Task 实体 |
| AITopic 做法四件套（步骤/组合/替代/提示词） | 方法卡详情页对应 sections |
| 知用派方法卡结构 | 第 10 节 10 项内容规范 |
| AIBase 工具详情页 | Tool 卡（配角页） |
| AIBase 双向互连 | `method_tools` 表 + `RelatedLinks` 组件 |
| AIBase MCP 案例写法 | 种子卡的组合教程写法 + 评测报告参考 |
| Futurepedia 筛选维度 | 方法库筛选器（任务 × 难度 × 耗时） |
| Futurepedia editorial SOP | `tested_at` + 90 天「待复测」badge + changelog + 6.7 重测触发 |
| Ben's Bites 组合叙事 | `why_this_combo` 字段写作要求 |
| Way to AGI 分类思路 | 方法库大类组织 |
| 自研：信源系统 | `sources` 表 + `method_sources` + 出处 badge（第 5 章） |
| 自研：评测系统 | `evaluations` 表 + 评测报告页 + 方法卡"评测证据"区块（第 6 章） |

### 8.3 冲突解决规则

- AITopic 按「用途」分 vs 知用派按「任务方案」分 → 统一为 **Task** 实体，一个概念，不许两套词。
- AIBase 以工具为中心 vs 我们以方法为中心 → 工具页永远从属于方法卡：首页不给工具入口，工具只出现在方法卡内链和工具库页。
- Futurepedia 四维筛选 vs 我们三维 → 用我们的（任务 × 难度 × 耗时）。
- **仲裁标准**：凡冲突，一律以第 2 节「核心旅程」为准——哪个更顺着「选任务 → 读方法 → 看评测 → 动手」，用哪个。

### 8.4 统一原则

一个旅程（第 2 节）、一个数据模型（第 4 章）、一套视觉语言（第 9.6 节）。不许各抄各的样式拼盘——拼接的是逻辑，不是界面。

---

## 9. 前端设计逻辑

### 9.1 设计原则

移动端优先；信息密度高；anti-花哨——方法卡是文档，不是营销落地页。动效只用于功能反馈（复制成功、步骤展开），装饰性动效一律砍掉。**评测证据和出处 badge 是页面的信任视觉，不许藏在二级页面。**

### 9.2 导航结构

首页 / 方法库 / 工具库 / 评测 / 收藏 / 使用路线。6 个一级入口，顺序按核心旅程排。首页不设工具入口。

### 9.3 页面线框（区块顺序即阅读顺序）

**首页**：
1. slogan（一句）
2. 任务入口（4 张大卡：任务名 + 一句话产出 + 难度）——首屏必须看到
3. 本周方法（3–5 张方法卡列表，带实测日期 badge）
4. 最新评测（1–2 份评测报告入口：标题 + verdict badge）
5. 一句话页脚

**方法卡详情页**（核心页面。顺序理由：先判断「适不适合我」，再看「证据硬不硬」，再看「做出来长啥样」，再动手，卡住了回来查）：
1. 标题 + 一句话产出
2. 元信息行：适合人群标签 / 难度 / 耗时 / 上次实测日期 badge（超 90 天标黄「待复测」）
3. **评测证据区块**：verdict badge（推荐/谨慎推荐/不推荐）+ 六维打分 mini 表 + 链接到完整评测报告；无评测时显示「暂无完整评测，轻量实测信息见下方」
4. 合格成果样例
5. 前置条件清单
6. 步骤（可折叠，每步编号；**每步关键断言旁带出处 badge**）
7. 为什么是这个组合
8. 可复制资产（提示词全文 + 复制按钮）
9. 卡住点与人工检查项
10. 替代办法
11. 实测信息（日期 / 版本 / 未验证部分）
12. 出处链接（按 T0–T4 分级列出）
13. 关联工具卡
14. （Phase2）「我照着做了」反馈按钮

**评测报告页**（独立页面，按 6.4 规范渲染）：评测对象 + 基线 + 样本说明 + 六维打分表（每项分数+证据）+ 卡点实录 + 结论 + 评测人/日期。风格像实验报告，不像软文。

**方法库页（/discover）**：筛选器（任务 × 难度 × 耗时 × 有无评测报告，即时过滤）+ 卡片列表（任务名 / 一句话产出 / 实测日期 / 难度 / verdict badge）。

**工具库页**：简单列表（名字 / 一句话 / 价格 / 免费额度）→ 详情页（介绍 + 关联方法卡）。

**收藏页**：本地收藏的方法卡列表 + 「只存本地，不会发给任何模型」提示。

**使用路线页**：入门 / 接单 / 创业三条，每条 3 步，链向对应方法卡。

### 9.4 组件清单（每个组件职责单一）

- `TaskSelector`：首页任务入口卡
- `MethodCard`：列表页方法卡（摘要，含 verdict badge）
- `MethodDetail`：详情页 sections 组合（按 9.3 顺序渲染）
- `MetaBadges`：难度 / 耗时 / 实测日期 / 待复测 badge
- `SourceBadge`：出处 badge（T0–T4 颜色区分，可点击跳转出处链接）
- `EvalSummary`：方法卡内的评测证据区块（verdict + 六维 mini 表 + 报告链接）
- `EvalDetail`：评测报告全文渲染
- `Checklist`：前置条件、人工检查项
- `CopyButton`：复制提示词 + toast「已复制」
- `StepAccordion`：步骤折叠（默认展开前 3 步）
- `ToolCard`：工具卡
- `RelatedLinks`：方法 ↔ 工具双向互链
- `FavoriteButton`：localStorage 收藏/取消
- `FeedbackButton`：Phase2 占位（Phase1 只留位置，不实现提交）
- `Changelog`：首页更新流

### 9.5 交互逻辑

- 筛选：即时过滤，无搜索框。
- 收藏：点一下存 localStorage，再点取消；收藏页实时读取。
- 复制：点击 → 写剪贴板 → toast 反馈。
- 步骤：移动端默认展开前 3 步，其余折叠。
- 待复测：`tested_at` 超 90 天自动标黄 badge，不隐藏内容。
- 出处 badge：点击跳转到页面底部的出处列表对应条目。

### 9.6 设计系统

沿用旧站务实风格：中性色为主、一个强调色（只用于 CTA 和复制按钮）；**verdict 三色**：推荐=绿、谨慎推荐=黄、不推荐=红；**出处 T0–T4** 用深浅不同的灰/蓝系区分（T0 最深）。系统默认无衬线字体；4px 间距基准；卡片圆角 12px、1px 边框、无大阴影。深色 / 浅色切换保留，用 CSS 变量实现。

**禁止**：渐变大标题、emoji 装饰、营销式 hero 图、各页面各用一套样式。

---

## 10. 方法卡 v2 内容规范（每张卡必须逐条满足，缺一项即不合格）

1. **要完成什么**：一句话，并给出一份「合格成果」长什么样（放样例，不是形容词）。
2. **适合谁 / 不适合谁**：各一句话，写清边界。
3. **前置条件清单**：需要哪些资料、工具、付费权限，列出来。
4. **具体步骤**：3–8 步，每步可执行，不说空话（如「打开 X」「粘贴 Y」「检查 Z」）。
5. **为什么是这个组合**：一句话讲清组合逻辑。不堆工具——如果一个产品就能完成，不许为了展示而拼四个。
6. **可试用的样例材料 + 可复制资产**：提示词模板给全文（可复制），不是截图。
7. **最容易卡住的地方 + 人工检查项 + 替代办法**。
8. **实测信息**：最后实测日期、工具版本。**尚未验证的部分必须诚实标注「未验证」，不许编造。**
9. **出处链接**：教程 / 官方文档来源，按 T0–T4 分级。
10. **断言-出处绑定**：每个关键断言必须绑定 `method_sources` 出处或标「未验证」（第 5.4 节铁律，构建时机器检查）。

写作铁律：不写「AI 赋能」「降本增效」类空话；每个断言都能动手验证；不确定的写「未验证」而不是编造；全中文。

---

## 11. 种子内容（Phase1 交付的内容）

### 11.1 四张方法卡（按第 10 节规范写）

1. **《客户访谈整理成提案》**：资料 = 访谈录音转写文本；组合 = Kimi/Claude + 飞书文档；产出 = 带出处的一页提案。
2. **《会议纪要转行动清单》**：资料 = 会议笔记；组合 = 已有 AI 助手 + 模板；产出 = 带责任人 + 截止时间的行动清单。
3. **《把收藏变成材料包》**：资料 = 浏览器收藏夹；组合 = Karakeep + AI 助手；产出 = 可检索的材料包。
4. **《数据变成一页结论》**：资料 = 已有表格；组合 = AI 助手 + Napkin + 演示模板；产出 = 一页解释图。

注意：步骤内容可合理编写，但凡未实际测试过的环节必须标注「未验证」，不许虚构实测日期和版本号。

### 11.2 一份完整评测报告样板（必须交付，证明第 6 章流程跑得通）

以方法卡 1《客户访谈整理成提案》为对象，按 6.3 SOP 真实跑一遍（定基线→脱敏样本→跑 3 遍→六维打分→写报告），输出 `content/evaluations/eval-interview-proposal-001.md`。报告中的耗时、卡点、分数必须是这次真实跑出来的记录，不许编造；跑不通的地方如实写进"卡点实录"，verdict 该是什么就是什么。

### 11.3 信源注册表初版

`content/sources.yaml` 至少 15 个条目，覆盖 5.2 清单的每一类（官方文档 / releases / 开源仓库 / 教程源 / 策展人），每个条目字段齐全。

---

## 12. 实施顺序（给 agent 的施工顺序）

1. **信源注册表**：按 5.2 建 `content/sources.yaml` 初版（15+ 条目）。
2. **跑通评测**：按 6.3 SOP 对方法卡 1 跑一遍，产出 11.2 的评测报告样板（这是验证第 6 章设计是否成立的关键一步，数据模型未定也能先用 Markdown 写）。
3. **数据模型**：按 4.1 建 `content/` 目录结构 + `_template.md`（方法卡/评测报告）+ zod 校验 schema（含断言-出处检查）。
4. **内容服务层**：写 `lib/content.ts`（实现 4.2 的同名函数，读文件版）。
5. **前端**：按第 9 章搭页面与组件——先 `MethodDetail` + `EvalDetail`（核心），再首页，再列表页。
6. **填种子内容**：4 张方法卡对照第 10 节逐项自查。
7. **跑第 13 章验收清单**，不通过不许交付。

---

## 13. 验收标准（全部满足才算做完）

**功能**：
- [ ] `npm run build` 一次通过，无 TS/ESLint 报错
- [ ] 4 张种子方法卡逐条对照第 10 节，缺一项即不合格
- [ ] 1 份完整评测报告对照 6.4 规范，缺一项即不合格
- [ ] 所有按钮 / 链接可点击且有真实去向，死链 = 不合格
- [ ] 筛选、收藏、复制三个交互真实可用（localStorage 持久化）
- [ ] 「不做」清单里的东西一件都没出现（工作台/登录/新闻流/榜单/搜索框）

**信源完整性**：
- [ ] 任一张卡抽查：每个关键断言都有出处 badge 或「未验证」标注，裸断言 = 不合格
- [ ] `sources.yaml` 15+ 条目，字段齐全，每类信源至少 1 个
- [ ] 构建校验能 catch 住一个故意写错的裸断言（演示一次）

**评测可信度**：
- [ ] 评测报告里六维打分每项都有"一句话证据"，无证据的分数 = 不合格
- [ ] 报告包含基线（人工做法耗时/成本），无基线的"省时 X%" = 不合格
- [ ] 卡点实录非空（真实跑 3 遍不可能零卡点，空的就是编的）

**内容**：
- [ ] 无「AI 赋能」类空话（抽查）
- [ ] 无虚构的实测日期与版本号

**性能与质量**：
- [ ] Lighthouse 移动端 85+
- [ ] 无演示用假数据占位（种子内容除外）
- [ ] 响应式：375px 宽下无横向滚动、无文字溢出

**可维护**：
- [ ] README 包含：本地运行、新增一张方法卡、新增一份评测报告、新增一个信源，四步说明（让非技术人员也能加内容）
- [ ] 组件职责单一，无跨层调用（页面不直读文件，只调 `lib/content.ts`）
- [ ] `scripts/import-source.ts` 存在并能跑通至少 1 个开源信源的导入（5.3）

---

## 14. 产品指标（轻量埋点，Phase1 预留事件名，Phase2 接入）

- 北极星：「照着做成功的人数」（`feedback_submit` 且 worked=true）。
- 辅助：`view_method`（方法卡阅读）、`copy_prompt`（模板复制）、`favorite`（收藏）、`view_evaluation`（评测报告阅读）。
- 事件名现在定死，Phase1 在代码里埋点位（console 或空实现），Phase2 接分析工具时不改业务代码。
