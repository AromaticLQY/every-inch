# 维护待办与费用/人工时间台账

这是本地 SQLite 服务合同。调用者必须提供真实会话中的 `User`；服务会再次查询数据库中的身份，只有编辑或管理员可读写，普通用户即使伪造 `role` 字段也会被拒绝。只读演示拒绝所有写入。迁移为 `008_maintenance_cost_ledger.sql`；已有服务进程需要重启以加载新迁移。

## 维护扫描

从 `src/server/maintenance.ts` 导入：

```ts
scanMaintenance(actor, { environment?: "live" | "fixture", at?: string, limit?: number })
listMaintenanceItems(actor, { status?, kind?, environment?, limit?, offset? })
transitionMaintenance(actor, id, { status, reason, expectedVersion })
```

`scanMaintenance` 只创建供人处理的待办，并返回 `{ created, conditions, scanned, scannedAt, environment, limit, items }`。默认 live；fixture 独立标记。默认每类实体扫描最多 1000 条，可显式设置 1–5000；`scanned` 是实际检查数量。扫描不是计划任务，也不会自行执行外部请求、付费复测、删除文件或改写评分。

| kind                   | 触发条件                                                      | 保留事实                                                                               |
| ---------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `stale_test`           | 已发布方法的 `testedAt` 或已确认运行的 `endedAt` 超过 90 天   | 原测试日期、方法/协议版本、90 天阈值、扫描参考日期；从未测试的 null 日期不当作过期实测 |
| `evidence_unavailable` | 到期、被撤下、文件缺失或 SHA-256 不符                         | 原 hash、到期日、原因、此前是否公开；不返回私有文件路径或原内容                        |
| `configuration_change` | 产品/套餐/关联模型快照变化，或 007 `catalog_changes` 的新事件 | 变化部分、前后版本/hash、受影响产品、方法和协议关联（若快照路径可计算）                |
| `source_failure`       | 来源明确异常，或所选环境中该来源最近一次采集失败              | 来源名、健康状态、job id、受控错误码；不复制依赖服务的原始报错或密钥                   |

第一次快照扫描建立基线；007 的已有未消费变更仍会产生待办。相同条件重复扫描只更新时间，不重复建单、变更人工版本或自动重开已解决事项。一次目录事件不会再生成同一产品的重复快照提醒。现有历史结果保持原样；公开汇总对不可用证据的处理沿用评测服务规则。

列表 `status` 可用 `open | acknowledged | resolved | pending | all`，默认 `pending`（open + acknowledged）；kind 为上表四值。列表 `limit` 为 1–500、默认 100，offset 非负。状态操作可切换 `open | acknowledged | resolved`，必须提供至少 5 字且至多 2000 字的理由及正整数 `expectedVersion`。版本冲突或无变化返回 409；身份、理由、状态前后版本写入审计及不可更新的事件表。来源恢复不会自动替人工解决旧待办。

## 费用台账

从 `src/server/cost-ledger.ts` 导入 `recordCost`、`listCosts`、`voidCost`、`costTotals`。

```ts
recordCost(actor, {
  runId, kind, measurement, amount, currency, occurredAt, basis, idempotencyKey,
  sourceAssetId?, sourceUrl?, periodStart?, periodEnd?, allocation?
})
voidCost(actor, id, { expectedVersion, reason })
listCosts(actor, { runId?, environment?, limit?, offset? })
costTotals(actor, runId)
```

- `kind` 为 `subscription | per_run | tool | amortized`；不把订阅、按次、工具与假设摊销混成一个数。
- `measurement` 为 `actual | estimate | unknown`。unknown 必须 `amount: null`；actual/estimate 必须为有限、非负的数字。操作者明确提供的 0 与未知值分开。
- `currency` 为受支持的 ISO 三字母币种。不会换汇或跨币相加。日期为有效 `YYYY-MM-DD` 或含时区的 ISO 时间，存储为 UTC；不接受靠 Date.parse 纠正的无效日期。
- `basis` 为操作者提供的 5–3000 字依据；日期、依据和 actor 均保留。来源可为同环境且未删除的证据资产或无内嵌凭证的 HTTPS 引用地址；引用地址不自动访问。
- 已知订阅必须提供 `periodStart` 与 `periodEnd`。摊销不能写为 actual；estimate 摊销必须提供至少 5 字的 `allocation` 假设。无法合理分摊时记录 unknown 或仅记录订阅口径，不自动编单次成本。
- `idempotencyKey` 为 8–160 字；同一 actor + key + 标准化 payload 重试返回原记录，payload 改变则 409。
- 环境由已有 `runId` 推导，客户端不能自行覆写。台账不会改写 `eval_runs` 的旧费用字段或正式评分。
- `voidCost` 需原版本与至少 5 字理由。作废保留原金额、日期、来源及记录身份，追加作废身份/理由/版本和审计。列表保留作废记录，统计只含 active。

`costTotals` 返回按 **kind + measurement + currency** 分组的数量和金额；unknown 金额仍为 null。没有跨币、跨口径的 grand total。

## 人工与等待时间

```ts
recordLabor(actor, {
  runId, stage, scope?, measurement, minutes, occurredAt, basis, idempotencyKey
})
listLabor(actor, { runId?, environment?, limit?, offset? })
laborTotals(actor, runId)
```

`stage` 为 `setup | operate | revise | review | wait`。setup 固定 `one_time`；其他阶段默认 `per_run`，也可显式指定 scope。unknown 分钟必须 null，已知分钟为有限非负值。日期、依据、身份和幂等规则同费用台账，记录不可更新。

`laborTotals` 按 **stage + scope + measurement** 分组，wait 的 `isHumanWork` 明确为 false。等待时间不与人工操作时长合并，一次性设置不隐藏到每次操作里。服务不根据人工耗时推算工资或费用。

## 验证

```sh
node --experimental-strip-types --test tests/maintenance-ledger.test.ts
```

12 项本地测试覆盖真实数据库身份、只读模式、90 天空日期/重复扫描、人工理由/并发版本、证据损坏/到期与环境隔离、007 变更去重、来源错误脱敏、未知与零值、多币分组、费用/时间校验、幂等、作废审计及等待时间。测试拦截 fetch，不调用外部服务。
