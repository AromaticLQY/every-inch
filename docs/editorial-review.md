# 来源候选与内容审核

本轮在 `006_editorial_reviews.sql` 与 `src/server/editorial.ts` 实现。来源原文、AI 草稿、人工内容是三类记录；字段对照和原文定位不等于产品实测。没有调用模型时保留未处理状态，不能把原文开头当成已生成的中文标题。

## 操作顺序

1. 采集或手工维护来源，后台保留原文、AI 结构结果和各处理标记。
2. 真实候选可带入人工表单；保存草稿时携带 `sourceItemId`，服务端核对登记来源、规范链接和环境。演示或未知环境只供预览，不能转为普通内容草稿。
3. 保存草稿 → 提交内容审核 → 采纳对应来源候选 → 检查发布。采纳只标记来源获审核并绑定草稿，不自动发布。
4. 退回、拒绝、归并均需原因、当前候选 token 和请求幂等键。归并还需目标候选 token；不能自归并、跨环境、形成循环或静默改变已经归并的主记录。
5. 已有公开内容时，编辑成草稿仍保留最后有效发布。必须显式撤回公开版本，才能退回或拒绝来源；撤回保留内容历史与未保存表单输入。

## API

`GET /api/admin/source-items/:id/review` 返回 `{item,history,linkedContent,relatedItems}`。`item` 与管理概览同形，包含 `updated_at` 和私有原文/AI body；只有编辑和管理员可读取。

`POST` 同一路径：

```json
{
  "decision": "accept",
  "reason": "已核对原文、任务关联和草稿限制，不构成产品实测。",
  "expectedUpdatedAt": "从读取结果携带的原令牌",
  "contentId": "已保存的草稿ID",
  "idempotencyKey": "每次意图生成的稳定请求编号"
}
```

- `decision` 为 `accept | return | reject | merge`，分别持久为 `approved | needs_review | rejected | deduplicated`。
- `merge` 使用 `mergeIntoId`、`targetExpectedUpdatedAt`；原文不被覆盖，建立独立来源关系与审核历史。
- 相同幂等键、相同载荷返回原结果；相同键不同操作返回 409。旧 token 或目标变化返回 409，界面保留输入并提供显式重新核对。
- 内容保存接口增加可选 `sourceItemId`，已建立绑定不能通过省略或换 ID 绕过；候选对应内容重复创建会整笔回滚。
- 原因、操作者、前后版本与决定保留在不可更新的审核表及审计中。公开内容只得到固定来源关系说明与出处链接，不输出内部审核理由、AI 原文或私人材料。

来源配置另使用 `sources.updated_at` 作为严格递增令牌。新来源可创建；修改已有来源必须传 `expectedUpdatedAt`。读取、比较、写入和审计在同一个数据库事务内，两进程竞争只有一个成功。

## 验证与当前边界

`tests/editorial.test.ts` 6 项覆盖采纳到发布、最后有效版本撤回、重复请求、同源绑定、演示隔离、冲突/角色与公开出处安全。`tests/source-concurrency.test.ts` 覆盖两进程编辑来源；最终 HTTP 验收另执行真实会话下的来源保存、发布、撤回和退回流程。

当前差异是逐字段原文/AI/人工对照，不是字符级合并器。同 URL 再次采集发现片段变化后，现可从不可变修订建立同一条目的新草稿，再走原审核发布流程；选择旧修订需明确确认，任何新原文都不会冒充旧 AI 草稿已处理。完整合同见 `source-revision-drafts.md`。完整材料授权、人工判断与真实产品试用仍需实际执行，不由审核状态替代。
