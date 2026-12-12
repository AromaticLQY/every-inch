# 来源修订到审核发布

2026-12-12，本轮补齐“发现同 URL 变化后只能已查看/忽略”的断点。新增迁移 `011_source_revision_drafts.sql`，复用现有 SQLite 和内容审核，不调用外部模型、不自动生成标题或发布、不增加服务。

## 用户路径

来源更新 → 打开一条修订 → 对照旧/新原文 → 核对并填写中文标题、摘要、任务、变化、步骤和限制 → 建立草稿 → 提交审核 → 采纳该草稿的来源修订 → 检查并发布。

原候选已有关联内容时，预填**当前已保存的人工内容**，并沿用 ID 和 slug；保存成新版本，不另建重复新闻。未有关联内容时，标题、正文和任务保持空白，必须人工填写。预填字段不代表已按新材料更新。材料中既有 AI 草稿只属于旧原文，新修订始终明确未重新调用 AI。

来源原文、抓取修订和草稿采用记录不可更新。公开页在新草稿和待审阶段保留最后有效版本。采用修订不会篡改旧 source item 正文、AI 标记或旧发布历史。

## 私有 API 合同

`GET /api/admin/source-revisions/:id/draft` 返回：

- `revision`：前后片段、指纹、修订状态和 `version`。
- `sourceItem`：原候选 `id/status/updatedAt`。
- `source`：登记来源 `id/name/updatedAt/active/licenseStatus`。
- `content`：已有内容的 `id/status/version/body` 或 null。
- `initialDraft`：预填人工稿；`sourceRevisionId` 指明此次选择。
- `adoption`：已经采用时的 `contentId/createdVersion/createdAt` 或 null。
- `latestRevisionId/isLatest`：这次材料是否为最新已发现修订。

读取核验数据库角色，使用一致性只读事务，不创建草稿或改变状态。

`POST` 同一路径输入：

```json
{
  "expectedVersion": 1,
  "expectedSourceUpdatedAt": "从 GET 返回值填写",
  "expectedSourceConfigUpdatedAt": "从 GET 返回值填写",
  "expectedContentVersion": null,
  "expectedLatestRevisionId": "从 GET 返回值填写",
  "allowOlderRevision": false,
  "reason": "人工核对本次修订变化的理由",
  "idempotencyKey": "一次编辑意图的稳定请求编号",
  "content": {
    "title": "四至四十字的中文短标题",
    "summary": "人工核对后的摘要",
    "taskIds": ["有效任务 ID"],
    "productIds": [],
    "changes": "相较旧版本的变化",
    "steps": ["可执行的步骤"],
    "limitations": ["仍未验证的条件"],
    "publishedAt": "2026-12-12T01:00:00.000Z",
    "verification": "unverified"
  }
}
```

`publishedAt` 是条目时间字段，不能把读取时间冒充原文的发布时间或产品实测时间。`verification` 只接受 `unverified` 或 `vendor_claim`。摘要、变化、每个步骤和限制上限均为 1,000 字，与现有内容编辑接口一致。新草稿 ID/slug 和来源字段由服务端决定；客户端不能借此改绑来源。

返回 `{revisionId,sourceItemId,contentId,contentVersion,content,reviewState:'needs_review'}`。其中 `content.status` 实际为 `draft`；`reviewState` 表示仍需后续审核，尚未发布，也尚未代替“提交审核”。

## 防覆盖与审核约束

1. 同一事务检查修订状态版本、原候选令牌、来源配置令牌、当前内容版本和最新修订 ID。其他编辑或采集在阅读后产生新状态，返回 409，旧内容不被覆盖。
2. 旧修订可以人工选择，但必须携带当前最新修订 ID 并明确 `allowOlderRevision=true`。不会默认以旧资料覆盖新依据。
3. 每条修订只能建立一次草稿。相同幂等键与相同载荷重放返回原结果；不同载荷返回 409。已采用后再次点击入口继续编辑对应内容。
4. 新版内容保留 `sourceRevisionId`，普通内容保存接口省略该字段也不会移除；不能直接改成另一个修订或伪造绑定。
5. 原“采纳来源”接口对修订草稿新增 `expectedContentVersion`，与当前草稿版本不符返回 409。采纳记录绑定修订、内容版本、全部人工事实字段的固定指纹和原审核记录。
6. 发布时必须存在匹配的修订采纳指纹。采纳后改标题、步骤、限制、任务、来源或其他正文会失去匹配，必须重新核对采纳。仅提交状态和更新时间变更不影响同一内容的采纳。
7. 已停用、许可待核实或域名已撤销的来源不能采用或发布修订；显式撤回旧内容仍可执行。
8. 演示或未知环境不能生成普通草稿。已归并、拒绝、归档、失败候选需先恢复有效审核状态；已忽略修订需先重新确认。仍被当前活动内容使用的修订不可直接忽略，以免把忽略误解成撤回内容。

本轮没有增加第二套审批界面或新发布入口。`GET /api/admin/source-items/:id/review` 额外返回当前绑定 `revision` 的原文及 `reviewed` 标记，帮助编辑明确正在核对哪个版本。公开内容可以带 `sourceRevisionId` 作为出处版本标识，不返回私有原文、采纳理由、指纹或审核身份。

## 测试与边界

`tests/source-revision-drafts.test.ts` 的 11 项使用原创材料和临时真实 SQLite，覆盖同 URL 草稿到发布、旧有效内容保留、无 AI 假标记、请求幂等、防重复、全部版本冲突、旧修订显式选择、绑定不可去除/改换、采纳后内容变化、撤销许可、角色与演示隔离、只读部署、忽略状态和事务回滚。另回归现有内容审核与来源更新测试。

测试中的 `live` 是用于验证服务端隔离规则的合成队列标签；没有访问第三方网站、调用模型、形成真实新闻或真实产品评测。UI 的实际浏览器行为仍由整站验收独立检查。

升级前使用现有备份流程；011 为新增表和索引，不重写旧内容。回滚使用完整备份和对应旧应用版本，不删掉仍被新草稿引用的迁移表后继续运行。
