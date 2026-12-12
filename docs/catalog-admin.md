# 模型、套餐与产品关系维护

实际实现：`src/server/catalog-admin.ts`、共享 DTO `src/lib/catalog-admin-types.ts`、迁移 `007_catalog_admin.sql`。这些领域函数只操作本地数据库，不访问外部服务、不购买套餐、不推断产品底层模型。

## 服务合同

所有读服务查数据库中的真实 editor/admin 角色；所有写服务还检查持久运行模式。每次修改必须附 `expectedVersion` 和 5–1000 字的 `reason`。版本检查、事实投影、历史、维护事件和审计在同一 SQLite 事务内完成，冲突返回 `409 VERSION_CONFLICT`。未知金额、来源和日期保留 null；不能用默认免费、今天日期或 guessed 模型填空。

| 函数 | 输入与行为 |
| --- | --- |
| `listCatalogAdmin(actor)` | 产品及已冻结版本、来源、模型、模型版本、全部套餐历史、当前产品模型关系。未知关联是明确 unknown。 |
| `saveModel(actor,payload)` | 模型身份 id/name、publisher、canonicalUrl、来源/核验状态；expectedVersion 对应 revision。名称更正保存新资料修订，旧快照保留。 |
| `saveModelVersion(actor,payload)` | id/modelId/versionLabel、来源、核验日期、releasedAt、notes；语义身份和版本名一旦登记不可改，编辑事实追加 revision。 |
| `savePlan(actor,payload)` | productId/productVersionId/planKey、套餐名/状态、原始价格口径、金额/币种/周期/单位、来源和有效日期。expectedVersion 是该产品及 planKey 的最大 version；每次新建不可变套餐行。 |
| `replaceProductModels(actor,payload)` | productVersionId、完整 links、expectedVersion。替换当前投影并保留上一版关系。unknown 必须独占；claimed/confirmed 必须指向已登记模型版本并绑定来源链接。 |
| `getCatalogHistory(actor,kind,entityId)` | 最近 100 次不可变资料修订及操作者/时间。kind 为 model/model_version/plan/model_links；套餐 entityId 为 productId:planKey。 |
| `publicProductFacts(productId)` | 无需登录的白名单只读 DTO，支持产品 ID/slug，只读取当前已发布产品版本的最新套餐与模型事实；不存在返回 undefined。 |

HTTP 路由由主线程在 `api.ts` 接线，客户端采用 `GET /api/admin/catalog` 和 `POST {action,payload}`，action 为 model/model-version/plan/links；本文不单凭领域测试宣称浏览器表单已经验收。

来源 URL 必须使用已登记、启用来源的 allowHosts，去掉跟踪参数与 fragment；有来源时必须记录实际核验日期。vendor_claim 需来源；编辑服务不接受 tested，不将登记事实转成本站实测。ISO 日期解析检查真实日历日期并统一为 UTC，避免日期字符串比较混乱。

价格记录必须同时明确金额、币种和计费周期；按量周期还需原文单位。未公开数值的联系销售套餐可记录已识别名称与价格文字，金额继续为 null。套餐报价是产品事实，不是实际支出账单，不自动摊销成每次调用成本。

## 历史与维护

- `catalog_admin_revisions` 保存不可修改/删除的快照；模型当前表是可重建投影，套餐每版为独立不可改写行。
- `model_version_metadata` 保存版本出处与核验日期；`plan_metadata` 保存价格出处、计费周期和单位。
- `catalog_changes` 是只追加事件，含 from/to version、原因及 affectedProductIds，供独立维护扫描识别复核范围。它自身不运行付费评测、不把旧结果迁移成新结果。
- `seedRelations` 只在产品版本没有任何模型关系时添加 unknown，后续内容维护不会重新插入未知关系、破坏已经核验的映射。

公开 DTO 为 `PublicProductFacts`，包含 productId/productVersionId/productVersionLabel、plans 和 models。每个套餐只输出事实、价格条件、来源及日期；模型只输出身份、版本、核验状态与出处。内部模型 notes、映射 note、维护 reason、审核与审计不输出。映射本身没有单独的核验日期，诚实返回 checkedAt:null，不能把保存时间当核验时间；模型版本及套餐的核验日期分别保留。发布新产品版本时，不把旧版本套餐、映射或评测条件自动套给新版本。

`tests/catalog-admin.test.ts` 的 9 项领域测试和 `tests/relations.test.ts` 的 5 项关系测试通过，日志为 `evidence/catalog-admin-tests.log`。覆盖数据库真实权限、伪造角色、只读写拒绝、版本冲突、来源绑定、日历错误、不可变历史、未知值、跨产品引用、重复映射及再次种子初始化。公开读取测试实际检查最新价格、同产品版本限定、私有备注 canary、当前版本切换与原冻结协议不变。测试数据在隔离临时数据库中销毁，不是正式模型或套餐事实。前端交互/API 接线仍需主线程端到端验证。
