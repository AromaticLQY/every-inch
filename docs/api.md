# API 合同与权限

实现入口：`src/app/api/[...path]/route.ts` → `src/server/api.ts`。同一处理器接受 `/api/...` 与 `/api/v1/...`；后者只作路径兼容，不代表另一套数据库。Node 24 运行时；读写服务位于 `src/server/`，页面读取位于 `src/lib/content.ts`。

## 响应与错误

成功统一为 `{"data": ...}`。公共列表通常为：

```json
{"data":{"items":[],"total":0,"nextCursor":null}}
```

`page_size` 默认 24、上限 100，`cursor` 是非负整数偏移，不是跨内容变化的快照游标。个人和管理列表当前是受控功能的直接集合，不声称所有列表均实现了游标分页。JSON 请求体在解析前按字节流限制为 250000 字节；multipart 在解析前也有总字节上限，并再次核对文件≤5MB。

失败统一为：

```json
{"error":{"code":"AUTH_REQUIRED","message":"请先登录，以保存和查看自己的记录。","request_id":"服务器生成的标识","details":null}}
```

业务错误使用 400/401/403/404/409/413/415/422/429/503 等状态；供应商/来源异常可返回 502/504，未知内部异常为 500。错误不返回堆栈、密码、授权头或原始私有材料。限流重试提示可在 `error.details.retry_after` 中出现，客户端不应假定每个响应都有 `Retry-After` 头。未实现的路径/方法组合当前返回 404，不将失败包装成 HTTP 200。

## 身份与写入来源

- `GET /api/auth/session` 返回当前用户和 `readOnly/mode`；未登录时 `user:null`。
- `POST /api/auth/login` 接收 `{email,password}`，使用数据库里的密码派生值验证，创建随机会话；Cookie 为 `every_inch_session`，HttpOnly、SameSite=Lax，HTTPS 下 Secure，有效期 7 天。服务器只保存 token 哈希。
- `POST /api/auth/logout` 撤销当前会话并清 Cookie。
- 没有公开自助注册/提权 API。开发账户由本地受限脚本创建，生产身份供应商未接入。
- 所有写入先经过持久环境判定、CSRF 来源检查和速率限制。浏览器请求的 `Origin` 必须等于本站 origin；无 Origin 的本地 API 客户端须显式传 `X-Every-Inch-CSRF: 1`，同时提供有效会话。该头不是用户身份凭据。
- 普通用户的 owner 从会话产生，不能通过 body 提交 `ownerId` 读取他人数据。编辑/管理员权限来自数据库角色，不来自前端字段。

| 身份 | 可读 | 可写 |
| --- | --- | --- |
| 匿名 | 已公开目录、方法版本、评测与公开证据 | 登录；不可写个人或管理内容 |
| user | 公共内容及自己的收藏/试用 | 自己的收藏、试用、个人删除/导出 |
| editor | 管理概览、候选、运行、必要的证据核查 | 来源、采集、实体/内容编辑、协议、手工结果、复核 |
| admin | editor 范围 | 另外允许证据撤回等管理操作 |

本地实现允许同一实际人员兼任编辑与复核，保存角色和理由，不声称独立专家盲评已发生。

## 公共读取

| 接口 | 返回/约束 |
| --- | --- |
| `GET /api/health` | 初始化数据库后的运行模式：`sqlite-persistent-local` 或 `read-only-preview`；`worker:separate-process` 是拓扑说明，不是 worker 心跳健康证明。 |
| `GET /api/scenarios`、`/api/tasks` | 场景/具体任务列表；详情支持 `/:id` 或已登记 slug。 |
| `GET /api/methods`、`/api/methods/:id` | 已发布方法；详情支持 `?version=N` 获取保存的方法快照，错误版本返回 400/404。 |
| `GET /api/tools`、`/api/products` | 同一产品集合的两个名称；`/:id` 返回产品资料。 |
| `GET /api/discover`、`/api/discover/:id` | 只读已发布的新用法，不返回后台待审核原文。 |
| `GET /api/sources`、`/api/skills` | 来源登记与 Skill 资料，支持详情；资料存在不表示来源当前在线或 Skill 已执行。 |
| `GET /api/search?q=...` | 1–150 字中文目标或工具名；返回 methods/products/tasks 分组，不调用外部模型。 |
| `GET /api/evaluations?task_id=...` | 按任务取固定协议及已公开的派生报告，采用公共列表分页。 |
| `GET /api/evaluations/:id` | 协议、哈希、参评对象摘要、允许公开的运行；默认 live。 |
| `GET /api/evaluations/:id/compare?target_ids=A,B` | 同协议二至四个不同候选；不存在或跨协议候选返回 422，不计算跨任务总榜。`products=` 为兼容参数名，值仍是候选 ID。 |
| `GET /api/evaluations/:id/evidence` | 从公开报告收集的证据 ID；不列出所有私有附件。 |
| `GET /api/evidence/:id` | 已公开附件或 owner/编辑/管理员可访问附件；未知/未授权为 404。下载有 nosniff、沙盒和 attachment 头，私有附件不缓存。 |

公共集合筛选为 `q`、`task/task_id`、`scenario/scenario_id`、`budget`、`language`、`difficulty`，以及 `privacy`、`verification`、`input`、`output`、`role`、`max_minutes/maxMinutes`。不同实体只应用其有定义的维度；隐私枚举是 local/public-only/unknown，时间上限须大于 0 且不超过 10000 分钟。无效隐私/状态/时间条件明确返回 400，不静默放宽这些约束。

`environment=fixture` 显式选择演示报告；未指定时是 `live`。fixture 不能混入 live 汇总。缺少合格运行时 `comparable:false`、`totalScore:null`，不能把它显示成 0 分。

## 个人记录

以下均需登录，读写只作用于会话当前用户。

| 方法/路径 | 输入与行为 |
| --- | --- |
| `GET /api/me/saved` | 返回当前用户收藏及保存的方法版本快照。 |
| `POST /api/me/saved` | `{methodId,methodVersion?}`；201；不静默把旧收藏换成最新版本。 |
| `DELETE /api/me/saved/:methodId` | 取消该方法收藏；兼容不带路径 ID、JSON body 的 `{methodId}`。 |
| `GET /api/me/trials`、`GET /api/me/trials/:id` | 本人试用列表/详情；他人记录与不存在的 ID 同为 404。 |
| `POST /api/me/trials` | `{methodId,methodVersion?,conditions?}`；201。可用 `Idempotency-Key`，同键异参为 409。 |
| `PATCH /api/me/trials/:id` | 可改 status/conditions/minutes/result/steps，必须提供 `expectedUpdatedAt`，旧版本为 409。不能改 owner、methodId 或方法版本。 |
| `DELETE /api/me/trials/:id` | 只删除本人记录。 |
| `GET /api/me/export` | 本人收藏和试用 JSON；包含个人材料产生的文字时应按私密备份保管。 |
| `DELETE /api/me/data` | 删除本人收藏和试用，不删除其他人记录或公开评测。 |

试用状态：`planned`、`in_progress`、`completed`、`unsuccessful`。个人“完成”仅表示用户自己的记录，不产生正式评测分数。数据库 `trial_steps` 将“未记录”与明确的 false 区分，步骤绑定保存的方法版本。

## 管理与异步任务

除特别说明，以下需要 editor 或 admin；公开预览不接受管理写入。

| 方法/路径 | 核心输入/行为 |
| --- | --- |
| `GET /api/admin/overview` | catalog、jobs、runs、audit、sourceItems、assets、contentDrafts、entityDrafts 和当前实体版本。仅管理身份可读。 |
| `POST /api/admin/sources` | `{source}`，按来源 schema 校验；记录允许域、许可状态及维护信息。 |
| `POST /api/admin/ingestion-jobs` | `{sourceId,url,environment,idempotencyKey}`；202 与真实 job_id/status_url。 |
| `POST /api/admin/eval-runs` | `{suiteId,candidateIds,caseIds,repetitions,environment,mode:"manual",idempotencyKey}`；202，锁定协议版本与哈希。 |
| `GET /api/admin/jobs/:id` | 真实队列状态、尝试次数、租约和错误。 |
| `POST /api/admin/jobs/:id/cancel` | queued 可进入 cancelled；running 先记录 cancelRequested，不能把请求取消冒充已停止。 |
| `POST /api/admin/manual-result` | runId、原始输出、逐门槛结果、逐维度分值/依据、evidenceIds、elapsedMs/humanMinutes/cost/failure；未知值用 null。 |
| `POST /api/admin/uploads` | multipart：file、environment、origin、license、redacted；≤5MB、限定 MIME/部分魔数、初始私有。 |
| `POST /api/admin/review` | `{runId,decision:"confirmed"|"rejected",reason}`；复核检查实际输出/失败、证据、环境/来源、脱敏和许可。 |
| `POST /api/admin/content` | 结构化中文内容，含 taskIds、来源、步骤与限制、状态；编辑旧记录需 expectedVersion。不能自行把动态标成 tested。 |
| `POST /api/admin/protocol` | `{suite,expectedVersion}`；只能建立下一个协议版本，旧冻结版保留。 |
| `POST /api/admin/entities` | `{kind,entity,expectedVersion?,status}`；kind 为 product/method/skill/task/scenario，先做引用与断言校验。 |
| `DELETE /api/admin/evidence/:id` | **admin**；撤回证据，后续公开汇总不再使用失效证据。 |

创建任务的响应示例只描述合同，不是假运行日志：

```json
{"data":{"job_id":"服务器生成的任务ID","status":"queued","status_url":"/api/admin/jobs/任务ID"}}
```

任务状态：`queued → running → waiting_review/succeeded/partial/failed/cancelled`。可重试依赖错误在最大次数内退避回 queued；等待人工结果不叫已完成。未配置网页/API 产品自动执行器时只提供手工向导，不偷偷替换成另一个产品。

内容状态采用服务端允许的转换：新内容先 draft，再 needs_review，审核后 published；已发布内容修改先保存新 draft 并保留上次公开版本，撤回则 archived。不能新建一条记录就直接发布。来源配置当前是单编辑本地维护口径：有审计，但没有 expectedVersion 乐观锁；不能把它表述成所有写入都有并发版本保护。

## 只读预览与未完成边界

在 Vercel 或显式只读模式，所有非 GET/HEAD 请求在写入前返回 `503 READ_ONLY_PREVIEW`。登录也不会产生一个随后丢失的“成功会话”。本地持久环境才可用上述身份、个人和后台写流程。

API 当前不是完整外部集成平台：无生产身份供应商、跨租户组织模型、云端对象签名 URL、生产部署的 PostgreSQL/RLS、支付或外部产品自动授权。这些能力不得由示例响应、种子记录或可点击按钮替代。

## 本轮新增与变更

- `GET /api/tools/:id/facts`（products别名同义）：当前产品版本的套餐与模型资料安全投影，未知值不推测。
- `GET/POST /api/admin/catalog`：结构化模型、模型版本、套餐和映射维护；POST action为model/model-version/plan/links，payload领域校验；history见catalog-admin.md。
- `GET/POST /api/admin/source-items/:id/review`：来源候选审核；完整合同见editorial-review.md。内容保存可带sourceItemId，候选先采纳再发布；fixture禁止普通内容保存。
- `POST /api/admin/sources`：已有来源必须expectedUpdatedAt；新来源可不带。overview.sourceMetadata携带读取令牌。
- `GET /api/admin/maintenance`、`POST /api/admin/maintenance/scan`、`PATCH /api/admin/maintenance/:id`：真实编辑身份、版本与理由；API不接受测试用at时钟。
- `GET/POST /api/admin/costs`、`/api/admin/labor`：列表数组与201新增；GET /summary?runId=只按类型/口径/币种分组。PATCH costs/:id以版本和理由作废，保留原账目。
- `GET/POST /api/admin/publication`：真实管理员和CAS，材料默认私有；复核confirmed必须独立outputRedacted:true。

以上管理入口均保留服务端权限与只读检查，旧/缺并发令牌不能静默覆盖。原始协议、候选、正文与审计仅供授权管理端；公开case私有时返回占位。API路径存在不等于浏览器交互或实际产品评测已验收。


## 2026-12-11 新增/调整

- GET `/api/search?q=&kind=&page_size=&cursor=`：共享白名单检索，返回hits、matches、counts、nextOffset，并保留methods/products/tasks兼容字段；200字、24关键词；页大小1–100。
- GET `/api/freshness`：公开覆盖率/最近成功检查时间，未运行保留null与unverified。
- GET `/api/admin/source-health`；POST `/api/admin/source-health/refresh` `{limit?:1..5}` 返回202，仅入队。
- GET `/api/admin/source-revisions?sourceId=&limit=&offset=`；PATCH `/api/admin/source-revisions/:id` `{decision:acknowledge|dismiss,reason,expectedVersion}`，不会自动更新内容。
- 上述后台接口核验持久数据库真实角色；公开GET支持ETag/304且每次重验证，私人数据仍no-store。证据附件统一private,no-store以即时检查撤回/到期。


## 2026-12-12：修订草稿、统一列表与按需原文

- `GET /api/admin/source-revisions/:id/draft`：编辑/管理员读取修订、当前内容、采用情况及编辑基准；只读，不生成内容。
- `POST /api/admin/source-revisions/:id/draft`：显式建立修订草稿，成功返回 201；需要修订、候选、来源配置、内容、最新修订的版本基准以及请求幂等键。旧修订需 `allowOlderRevision=true`。完整字段合同见 `source-revision-drafts.md`。错误输入 422，旧基准/重复采用冲突 409。
- `POST /api/admin/source-items/:id/review`：修订内容采纳需 `expectedContentVersion`；采纳绑定内容指纹。普通来源审核合同保留。`POST /api/admin/content` 的 `sourceRevisionId` 为可选绑定标识；省略已有绑定不会解除绑定，普通接口不能切换它。
- `/tools`、`/products`、`/discover`、`/evaluations` 的 API 列表与网页共享任务/关键词匹配；接受任务 ID 或 slug。工具支持 `language`；评测支持 `scenario`，兼容 `task_id/scenario_id`。API继续使用 `page_size/cursor`，网页使用 `page`。筛选值首尾空白统一处理，未知硬条件返回空，复杂查询400。
- 管理 overview 的 `sourceItems[].body` 为带 `previewOnly:true` 的有界预览，不再附带原文或AI逐项断言。完整候选材料仍由 `/api/admin/source-items/:id/review` 按权限读取。前台不能把预览对象当完整审核材料。
- 已存在的公开协议权限只读查询，不为每次公共读取重复申请写锁；撤回与哈希核对仍逐次生效，不使用会过期的权限缓存。
