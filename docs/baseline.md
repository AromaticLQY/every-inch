# 重构前基线

检查日期：2026-11-01（Asia/Hong_Kong）。本文件记录本地可见源码与保留的历史验证记录，不把旧版本测试当作新产品验收。

## 输入与边界

- 本轮主要求：`AI树莓派_完整重构与垂直评测主提示词_20261101(1).txt`。
- 补充要求：`树莓派重构提示词-v1 (1).md`。文件内部标题为 v3.0，其范围与主要求不完全一致，取舍见 [decision-log.md](decision-log.md)。
- 原源码目录：`/workspace/scratch/1b3ed6efbb2f/v21-work/ai-raspberry-pi`。
- 新实现目录：`/workspace/scratch/1b3ed6efbb2f/raspberry-rebuild`。新界面不继承旧版本 CSS 叠加文件；可维护的来源治理、输入校验和内容仍可逐项复用。
- 已知旧测试入口：`https://ai-raspberry-final-preview.vercel.app/workbench?tab=puzzle`。此处只记录用户提供的地址；本基线审计没有重新访问该站，也没有改变托管配置。
- 本轮默认授权是可逆本地实现和测试。提示词没有额外授权付款、新建付费服务、生产发布、生产数据迁移、对外联系或上传私密材料。既有会话授权由主线程结合具体动作判断。

## 技术栈与可复用资产

| 项目 | 本地观察 |
| --- | --- |
| 前端与服务端 | Next.js App Router；package.json 为 Next `^16.3.4`、React `19.2.4`、TypeScript `^5`，有 package-lock.json。锁定安装版本而非凭此范围判断最新版。 |
| UI | Lucide、next-themes、Zustand、Tailwind/PostCSS、Motion。布局同时导入 V10–V22 多份全局 CSS，存在选择器层叠成本。 |
| 文件读取 | mammoth、pdfjs；旧流程支持可提取文字的 PDF、DOCX、TXT、Markdown、CSV，小样大小与长度有边界。 |
| 本地归档 | better-sqlite3；`.data/airp.db` 保存 archive、translations、llm_cache、source_runs，并有后续刷新记录表。不是个人试用、产品版本或评测关系库。 |
| Vercel 持久化 | `data-dir.ts` 在 Vercel 默认使用 `/tmp/airp`；`remote-state.ts` 通过私有 Blob 恢复/发布协调快照。不能把 `/tmp` 当作重启后持久数据库。 |
| 外部模型 | OpenAI 兼容适配、服务端环境门控、调用额度、缓存与来源/能力检查已有实现；本地未检查真实密钥值，也未调用供应商。 |
| 来源治理 | RSS、GitHub、Hacker News、n8n、X 等适配器，公开抓取约束、缓存、失败回退、刷新租约、中文标题/摘要筛选。接入代码存在不等于当前上游可用或许可已核验。 |
| 内容 | 八类任务、编辑方法、能力/输入输出关系、虚构样例、官方参考链接、旧方法快照可作为迁移候选；不能自动升级成实测证据。 |
| 维护要求 | `AGENTS.md` 要求编辑前阅读已安装 Next.js 对应文档；新实现保留该工程要求。 |

## 旧产品功能与真实保存方式

| 路径/能力 | 代码可见行为 | 重构中的处理 |
| --- | --- | --- |
| `/`、`/start`、`/start/[id]` | 入门/接单/创业路线及编辑任务；部分固定样例 | 改为具体任务、场景评测、成果预览；有用素材需重新核对。 |
| `/all`、`/items/[id]`、`/daily` | 聚合信息流、归档、中文发布门槛和阅读功能 | 将可行动能力变化迁到发现区；旧新闻不直接变成方法或评测。 |
| `/discover`、`/methods/[id]` | 方法浏览、筛选、预览、来源、样例/实际试做区分 | 新 `/methods` 为方法入口；旧方法 ID 建映射，不静默改写保存版本。 |
| `/workbench`、`/assistant` | 需求点选、AI 方法组合、步骤、背景确认、备份 | 旧工作台不再是产品主轴；兼容入口指向简洁个人试用或方法选择。 |
| `/workspace`、`/workflows` | 编辑与 AI 方案快照、选中方案、进度、备注 | 作为只读旧记录导入候选，不直接写入新正式评测。 |
| 收藏、阅读、反馈、方案 | Zustand persist / localStorage，无账号云同步 | 明确告知本地临时与服务器个人记录的区别；迁移需预览、确认和撤销。 |
| `/api/method-compose`、`/api/work-assistant` | 配置检测、真实供应商请求、校验/限流/失败状态 | 服务层边界可参考；新评测任务另建冻结协议、预算和证据链。 |
| `/api/refresh`、`/api/health` | 刷新协调、上次有效状态、健康信息 | 复用理念而不是原样把长任务放进新 HTTP 请求。 |
| `/sources`、`/radar`、`/brief` | 诊断页面通过开关控制；开关不是身份鉴权 | 新后台需真正编辑/管理员服务端权限，不能只隐藏页面。 |

旧个人数据键包括 `ai-raspberry-methods-v1`、`ai-raspberry-work-v1`、`ai-raspberry-discovery-v1`、`ai-raspberry-favorites-v3` 及偏好/已读键。此审计只检查实现，没有读取用户浏览器私有数据。

## 版本与验证证据

- `README.md` 仍宣称“最新 V17”，但源码已有 V22 方法详情、工作台与需求选择组件，说明说明文档滞后。
- 保留的 `verification/v22-tests.log` 记载 563 项通过、0 失败；`verification/v22-build.log` 记载 Next 16.3.4 本地生产构建成功。另有 ESLint 和类型检查日志。
- 这些是重构前保留的历史日志，本审计没有重新执行旧项目构建和测试。
- 本地 `verification/v22-online.json` 在本次检查时不存在；不能据此前会话摘要补成当前本地验收文件。
- 新实现的测试、数据库迁移、权限、队列、响应式和线上检查均需独立产出证据，见 [requirement-traceability.md](requirement-traceability.md)。

## 环境变量名称与用途

仅从源码提取名称，未读取、复制或输出密钥值。项目根目录只发现 `.env.example`。

| 名称 | 用途 |
| --- | --- |
| `LLM_API_KEY`、`LLM_BASE_URL`、`LLM_MODEL` | 公共内容 AI 处理供应商配置。 |
| `WORK_ASSISTANT_API_KEY`、`WORK_ASSISTANT_BASE_URL`、`WORK_ASSISTANT_MODEL` | 工作助手供应商配置。 |
| `LLM_PROJECT_DAILY_CALL_LIMIT`、`LLM_BACKGROUND_DAILY_CALL_LIMIT`、`LLM_FEED_EDITOR_DAILY_CALL_LIMIT`、`LLM_ASSISTANT_HOURLY_CALL_LIMIT` | 项目、后台、编辑和助手调用限制。 |
| `BLOB_STORE_ID`、`BLOB_READ_WRITE_TOKEN` | 旧 Vercel 快照读写配置。 |
| `DATA_DIR`、`VERCEL` | 本地数据目录和托管环境选择。 |
| `CRON_SECRET`、`REFRESH_TOKEN` | 定时/受保护刷新入口。 |
| `TWITTERAPI_IO_KEY`、`TYPESAFE_API_KEY`、`X_PUBLIC_API_ENABLED`、`X_PUBLIC_MIRRORS_ENABLED` | X 来源与公开读取路线。 |
| `RSSHUB_BASE`、`AIHOT_ENABLED`、`SOURCE_LIVE_REFRESH`、`SOURCE_LIVE_REFRESH_INTERVAL_MINUTES` | 来源代理、开关与刷新节奏。 |
| `JEV_API_KEY`、`JEV_MODEL` | 历史 JEV 判断适配。 |
| `ENABLE_DIAGNOSTICS` | 旧诊断页面发布开关，不是认证。 |
| `ALLOW_INSECURE_TLS`、`NODE_TLS_REJECT_UNAUTHORIZED` | 源码存在 TLS 相关开关引用；新实现不得默认降低 TLS 校验。 |

## 缺口与已知未知

1. 旧系统围绕信息流和个人拼装工作台组织，没有完整的任务级评测协议、案例、运行、评分复核、证据与派生比较实体。
2. 无真实用户、编辑、管理员身份/会话与服务器个人数据隔离；localStorage 不等于云端个人数据库。
3. 旧关系型归档与 Blob 快照不能直接承担新后台的高频事务、持久队列或多用户数据。
4. 没有本轮已核验的 AIBase/Futurepedia 路径证据；参考文档中的能力描述只能作待观察假设。
5. 没有本轮真实产品评测所需套餐、账号地区、授权材料、人工基线及独立评审记录。空分数必须保留为空，不能补造。
6. 历史 Blob 配额提醒只是提示词中的线索。当前账户用量、账单、暂停状态和额度窗口在此未检查；公开页面可访问也不能证明存储写入健康。
7. 新生产数据库、持久 worker、对象存储归属和身份供应商尚未确认。缺少这些资源不阻止本地数据库/文件存储/队列测试，但阻止宣称相应云端能力已连接。

## 安全的迁移与回滚基线

- 原目录和旧 ZIP 保留，不清空 `.data`、浏览器存储或 Blob。
- 新数据使用独立数据库、迁移版本和 fixture/live 命名空间。首次导入先 dry-run，记录源 ID、旧 slug、内容哈希和迁移批次。
- 旧方法/文章路由保留显式映射；无法映射的内容给出兼容页与原 ID，不默默跳到不相关任务。
- 个人备份只在用户确认后导入；旧虚构样例只能成为 `demo_fixture`，旧“正在试/用过”记录不能成为本站正式评测。
- 发布前验证备份恢复；失败时回到旧源码与旧数据，新库迁移由版本化脚本回滚或恢复快照，不以删除源数据作为回滚。
