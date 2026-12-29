# 架构与数据边界

本轮实现是 **Next.js / TypeScript 模块化单体 + 独立 Node worker + 本地 SQLite + 受控文件证据存储**。它不是已部署 PostgreSQL/S3 的系统。生产数据库、远程对象存储、生产身份供应商及付费产品适配器未在本轮自动配置。

## 模块与部署位置

```mermaid
flowchart TD
  B[浏览器] --> W[Next.js 页面与 API]
  W --> C[内容服务 lib/content.ts]
  W --> A[会话与服务端权限]
  C --> R[领域服务与仓储]
  A --> R
  R --> D[(本地 SQLite)]
  W --> F[受控证据文件]
  J[独立 Node worker] --> Q[数据库任务与租约]
  Q --> D
  J --> R
  J --> S[允许清单来源读取]
  S --> X[公开 HTTPS 来源]
```

- **Web 进程**负责页面、会话、短请求、创建任务和审核；页面通过内容或评测领域服务读取，不直读文件/数据库。
- **worker 进程**从 `jobs` 表领取任务，不依赖浏览器在线，也不在一个 HTTP 请求里长时间执行。
- **SQLite 文件**默认 `.data/every-inch.sqlite`，`EVERY_INCH_DB_PATH` 可改为持久磁盘路径；启用外键、WAL 和 busy timeout。
- **证据文件**默认 `.data/evidence`，`EVERY_INCH_ASSET_DIR` 可配置；文件名使用服务器 UUID，数据库保存 owner、环境、来源类型、哈希、许可和公开状态。
- `VERCEL` 环境或 `EVERY_INCH_READONLY_DEMO=1` 使用内存 SQLite 读取种子，并关闭写入。它是只读内容预览，不提供伪造的持久上传、个人云记录或运行队列。

## 实际代码职责

| 文件 | 职责 |
| --- | --- |
| `src/lib/domain.ts` | 任务、产品、方法、来源、协议、运行、证据、个人试用和任务的共享类型。 |
| `src/lib/content.ts` | 前台内容服务；筛选方法、关联工具/方法、读取协议和公开比较报告。 |
| `src/server/db.ts` | Node 24 `node:sqlite` 连接、首次迁移、事务、只读预览判定。 |
| `src/server/repository.ts` | 种子初始化、版本化内容/协议、来源、个人收藏和试用、审计。 |
| `src/server/auth.ts` | 本地密码验证、随机会话 token 的哈希存储、角色检查、同源写入校验和速率限制。 |
| `src/server/security.ts` | 来源 HTTPS/主机允许清单、DNS 地址检查与绑定、受限跳转、超时/体积/文本类型。 |
| `src/server/queue.ts` | 数据库幂等入队、原子领取、租约 token、心跳、结束/重试、取消请求。 |
| `src/server/execution.ts` | 按冻结协议创建运行、手工结果、证据核查、复核、后台概览。 |
| `src/server/evaluation.ts` | 纯评分、候选汇总、公开报告与同协议二至四对象比较。 |
| `src/server/assets.ts` | 限制上传、私有存储、哈希核对、授权下载。 |
| `src/server/entities.ts` | 实体草稿、版本和发布编辑边界。 |
| `src/server/catalog-admin.ts` | 专用模型/模型版本、不可变套餐报价、产品版本模型映射与资料修订；白名单公开事实投影不带出内部备注。 |
| `src/server/seed-relations.ts` | 从已保存的目录/方法版本规范化模型关系、价格说明、能力断言、Skill 版本、步骤与依赖；未知数据保留空值。同步个人试用步骤。 |
| `src/server/ai.ts` | 显式启用的 DeepSeek 中文草稿适配器，次数限制和结构校验；默认不调用。 |
| `src/server/worker.ts`、`jobs/worker.ts` | 实际领取和处理来源/手工评测任务；保持独立进程，等待审核不伪装完成。 |
| `scripts/import-source.ts` | 独立的允许来源快照导入 CLI，产出待审核 JSON，绝不自动公开；详见 `import-source.md`。 |

API 与运维脚本最终入口见 [api.md](api.md)、[operations.md](operations.md)。模块存在只证明实现位置；具体测试结果仍以验收报告为准。

## 三条消息流

### 来源候选到发布

```mermaid
sequenceDiagram
  participant E as 编辑
  participant W as Web API
  participant D as SQLite
  participant J as Worker
  participant S as 允许清单来源
  E->>W: 创建来源采集任务
  W->>D: 校验角色、幂等入队
  J->>D: 原子领取与租约
  J->>S: 受限 HTTPS 读取
  S-->>J: 文本或明确失败
  J->>D: 规范链接、哈希、待审候选
  E->>W: 查看来源、编辑中文草稿
  W->>D: 保存新版本与审核原因
  E->>W: 发布或撤回
  W->>D: 校验发布条件并记录审计
```

来源读取成功不等于中文筛选、翻译和标题已完成。未完成的候选保持待审核；导入器保留英文原题，不将其回退到公开中文流。未配置付费模型时不能宣称 AI 草稿适配器已运行；编辑可通过真实手工维护路径继续工作。

### 协议、运行、证据与比较

```mermaid
sequenceDiagram
  participant E as 编辑与复核者
  participant W as Web API
  participant D as 数据与证据存储
  participant J as Worker
  E->>W: 建立新协议版本
  W->>D: 冻结协议与输入哈希
  E->>W: 创建手工评测运行
  W->>D: 202 入队与幂等键
  J->>D: 领取、校验冻结版本
  J->>D: 建立待填写运行
  E->>W: 上传真实或明确演示证据
  W->>D: 保存原始输出、门槛、评分依据
  E->>W: 填写复核决定与理由
  W->>D: 核验证据环境、来源、脱敏与许可
  W->>D: 派生公开同协议比较
```

`executionStatus`、`gateStatus`、`reviewStatus` 分开。`environment`、`origin`、`executionMode` 也分开：手工的本站真实运行仍可为 `first_party_test`，fixture 只能为 `demo_fixture`。没有证据不会自动变成已实测。普通报告默认读取 live，fixture 需明确选择，不能混入 live 汇总。

### 个人试用与 owner 隔离

```mermaid
sequenceDiagram
  participant U as 用户
  participant W as Web API
  participant A as 会话服务
  participant D as SQLite
  U->>W: 选择方法并开始试用
  W->>A: 验证会话与写入来源
  A->>D: 查询 token 哈希、身份与角色
  W->>D: 以当前用户保存方法版本
  U->>W: 修改步骤、条件和结果
  W->>D: 仅按当前 owner 查询与更新
  U->>W: 导出或删除个人记录
  W->>D: 只作用于当前用户
```

客户端不能通过传入 `ownerId` 或角色改成另一个用户。个人试用不是正式评测，不能把“已完成”的个人反馈直接记成公共比较样本。

## 数据关系与物理表

核心关系如下，其余版本/证据/审计关系见表格。下图只概括已建物理关系，不代表完整生产实体均已实现。

```mermaid
erDiagram
  SCENARIOS ||--o{ TASKS : contains
  TASKS ||--o{ METHODS : guides
  METHODS ||--o{ WORKFLOW_VERSIONS : snapshots
  TASKS ||--o{ EVAL_SUITES : evaluates
  EVAL_SUITES ||--o{ EVAL_SUITE_VERSIONS : freezes
```

| 分组 | 物理表 | 关键约束/边界 |
| --- | --- | --- |
| 分类 | `scenarios`、`tasks` | 稳定 ID、唯一 slug；task 外键关联场景。其他词表维度主要在结构化 body 中。 |
| 产品/模型 | `products`、`product_versions`、`models`、`model_versions`、`product_model_links`、`plans` | 产品 slug 唯一；版本和模型关系分开。未提供真实模型身份时 models 表为空、关系 unknown，不造一个“unknown 模型”。价格说明绑定产品版本与来源；未知套餐名、金额、币种和有效期为 null。 |
| 方法 | `methods`、`workflow_versions`、`method_products`、`method_sources` | 方法关联 task；产品/来源关联外键；方法版本快照带哈希并禁止 UPDATE。 |
| 来源编辑 | `sources`、`source_items`、`source_claims`、`source_item_links`、`content_items`、`content_versions` | canonical URL 唯一，来源条目有处理状态；原主张与转载/重复/更新关系可单独记录。没有观察到关联不填造关系；内容有草稿/发布状态及版本。 |
| 能力断言 | `capabilities`、`capability_claims`、`capability_claim_sources` | 从已有产品主张生成来源陈述，不升级成已测试能力；来源绑定与 source_claim 的来源必须一致；tested 需证据引用。 |
| Skill | `skills`、`skill_versions`、`skill_compatibility` | 内容哈希变化追加不可修改版本；依赖、权限和输入输出可查询，兼容性未验证保持 unknown，不能只凭格式相同标 verified。 |
| 步骤/交接 | `workflow_steps`、`workflow_step_sources`、`workflow_dependencies` | 绑定方法快照版本与顺序；相邻关系由方法顺序生成，格式提示不是无损交接证据；validated 需证据引用。 |
| 评测协议 | `eval_suites`、`eval_suite_versions`、`eval_cases`、`candidates` | 复合版本外键，案例 input_hash；冻结协议和输入禁止 UPDATE；参评对象绑定同协议版本。 |
| 运行 | `eval_runs` | job/candidate/case/repetition 复合唯一；环境、来源、门槛和复核状态受约束；输出/评分的结构化字段在 body 中。 |
| 身份 | `users`、`sessions` | email 唯一、服务端角色枚举；只存密码派生值与 token 哈希，不把原密码/token 写日志。 |
| 个人 | `saved_items`、`personal_trials`、`trial_steps`、`mutation_receipts` | owner 外键、方法版本、幂等收据；saved owner+method 唯一。步骤“未记录”为 null，明确 false 为 0，触发器拒绝跨方法版本。 |
| 证据 | `evidence_assets` | owner、fixture/live、来源、哈希、大小、许可、脱敏、public、软删除和 expires_at；公开汇总排除失效/篡改文件，文件内容不直接进关系表。 |
| 队列 | `jobs`、`job_attempts` | 幂等键唯一，payload_hash 防同键异参，租约 token 和到期时间，最大尝试与取消请求。 |
| 编辑追溯 | `entity_revisions`、`reviews`、`audit_logs`、`rate_limits`、`migrations`、`catalog_seed` | 实体版本、不可修改的复核历史、操作前后版本/trace_id、限流窗口、迁移版本、一次性种子标记，防止读取时旧种子覆盖编辑结果。 |
| 专用事实维护 | `catalog_admin_revisions`、`model_version_metadata`、`plan_metadata`、`catalog_changes` | 模型和关系修订不可改写；套餐报价独立追加，来源/计费周期分开；版本变化供维护扫描消费，不静默改变评测候选快照。 |

实际 DDL 以 `db/migrations/*.sql` 为准，按编号和迁移标记顺序应用。`001`–`005` 是核心、保留期、关系、种子及复核历史；`007_catalog_admin.sql` 增加专用事实维护结构。后续编辑/维护/公开权限扩展需结合对应领域文档和本轮测试记录核对。SQLite 服务层承担 owner/role 授权，并非 PostgreSQL RLS；必须用普通应用身份测试隔离。

## 比较与可信度规则

- 任务权重为正、维度唯一且合计 100；评分有范围和文字依据。缺分不当 0，也不重新分摊权重。
- 只有运行完成、门槛通过、所需维度和证据完整且经复核的结果才可产生可比总分。
- 独立案例数量与同案例重复编号分开计算；样本和重复覆盖不足时不展示完整总分。
- 比较只接受同协议内二至四个不同对象；协议不兼容明确拒绝，不生成跨任务总榜。
- 公开报告仅使用可公开且未删除的证据。派生汇总从运行重建，不手填一个分数覆盖原始结果。
- 真实执行日志、fixture 流程验证和外部厂商资料是不同证据，不互相改名。

## 尚未完成的生产边界

1. **没有 PostgreSQL 连接与 RLS 实现**；本地 SQLite 不被描述成 PostgreSQL，也不把内存预览描述成持久云端数据库。
2. **没有远程对象存储/签名链接或常驻托管 worker 配置**；需要选定持久主机/托管任务机制后再验收。
3. **没有生产身份提供商集成、密码找回/邮箱验证等完整账号生命周期**。当前本地 scrypt+服务端 session 是可测试软件身份，不等于成熟身份平台已接入。
4. **没有自动购买或调用外部付费评测产品**。自动适配器未配置的对象保留待人工验证，不能拿某 API 冒充产品网页实测。
5. 模型/套餐/能力/Skill/步骤/来源关系已有规范化表，模型/套餐录入有专用版本服务；真实未知的模型身份、套餐金额/有效期、未测试兼容性和未观察到的转载关系仍为空/unknown。领域测试不替代前端表单/API端到端验收，服务存在也不能当作已核验真实价格或模型身份。
6. 上传限制/魔数/附件下载隔离不等于已接入恶意文件扫描服务。生产启用公众上传前仍需隔离扫描和对应安全验收。

上述边界是明确未实现/未配置项，不因界面存在入口而改成完成。

## 本轮新增持久领域能力（006–009）

- 006：来源与内容绑定、不可修改审核历史、幂等收据；公开出处投影不输出审核原因。
- 007：模型、版本、套餐及产品映射的结构化维护和不可变修正历史；publicProductFacts只返回当前产品版本的公开事实。
- 008：维护快照/待办/事件、费用与人工时间台账；不自动运行付费任务或把估算写成实测。
- 009：材料与正文独立公开许可，和冻结协议/运行记录分离；所有公开出口使用投影。

`source-provenance.ts`、`editorial.ts`、`catalog-admin.ts`、`maintenance.ts`、`cost-ledger.ts`、`publication.ts` 分别承担上述职责。源配置和协议的两进程并发检查通过，不能只依据前端按钮判断版本锁有效。当前仍是本地SQLite/文件/独立worker，没有由新增表结构获得云端持久资源。
