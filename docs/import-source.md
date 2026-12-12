# 开源信源导入：一次真实元数据快照

本轮读取了 Microsoft 官方 `microsoft/autogen` 仓库的公开元数据、GitHub `releases/latest` 返回值，以及根目录 `LICENSE` 和 `LICENSE-CODE`。只保留一条 release 的事实字段和一句必要短摘录，没有执行仓库代码、安装 AutoGen、批量复制资料或把第三方数据库搬入本站。

## 实际核验

- 仓库：<https://github.com/microsoft/autogen>。
- 读取入口：<https://api.github.com/repos/microsoft/autogen/releases/latest>。
- 本次 API 返回：`python-v0.7.5`，release ID `251006347`，原发布于 `2025-09-30T06:18:26Z`。该日期与本轮抓取时间分开保存；不因本轮获取就宣称这是刚发布的新能力。
- 对应版本：<https://github.com/microsoft/autogen/releases/tag/python-v0.7.5>。
- 根 [`LICENSE`](https://github.com/microsoft/autogen/blob/main/LICENSE) 是 **CC-BY-4.0**；代码专用 [`LICENSE-CODE`](https://github.com/microsoft/autogen/blob/main/LICENSE-CODE) 是 **MIT**。不能用代码许可概括整个仓库内容。输入与候选保留许可链接、来源 blob SHA、Microsoft AutoGen contributors 署名和使用范围说明。
- 输入快照：`fixtures/oss-autogen-release.json`。实际抓取时间、输入/输出 SHA-256、运行记录见 `evidence/open-source-import.json`。

这次只验证“取得公开来源 → 保留出处/许可/原始日期 → 规范化候选 → 幂等再导入”。它不是 AutoGen 产品/工作流实测，不产生本站评分，也不证明任一任务适配。

## 如何复现本地导入

在项目根目录，用 Node 24 执行：

```bash
node --experimental-strip-types scripts/import-source.ts --input fixtures/oss-autogen-release.json --output evidence/imported-candidates.json
node --experimental-strip-types --test tests/import-source.test.ts
```

第一次实际运行导入 1 条、重复 0 条；紧接着再次运行导入 0 条、跳过重复 1 条，候选总数仍为 1。两个真实 CLI 结果分别保留在 `evidence/open-source-import-first-run.log` 和 `evidence/open-source-import-repeat-run.log`。输出文件已随本次实现保留，再运行应显示重复跳过；若想验证从零开始，请指定另一份新的临时输出文件，不删除已审核内容。

## 导入合同

`--input FILE --output FILE` 只接受本地 JSON，不在 CLI 内发起网络请求，不执行来源内容，不自动写正式数据库。

输入约束：

- 当前仅登记 `src-autogen-releases`，仓库固定 `microsoft/autogen`，API 入口固定。
- release URL 必须 HTTPS、无凭据、无非默认端口、主机为 `github.com`，路径必须位于该仓库 `releases/tag/`；tag 与路径一致。
- 最多 50 条输入记录，输入和输出各不超过 256 KiB；字段长度受限。未知来源、许可变化、私有 draft、错误日期、错误发布者或 canonical 指向另一资源时，整次失败，原输出不变。
- 只删除明确追踪参数 `utm_*`、`fbclid`、`gclid` 和 fragment；其余参数保留。显式 canonical 不得悄悄抹掉语义参数。

每条候选保留：稳定 ID、source ID、原 release ID、原始/规范 URL、原始标题/语言/发布者、原发布/更新时间、发现/抓取时间、短摘录、tag、内容哈希、许可与署名。相同 canonical 和内容哈希重复导入不会新增；同一资源内容变化则追加 `updated` 修订并引用前一候选，不覆盖旧版本。

输出固定为：

```json
{
  "stage": "needs_review",
  "publicationStatus": "draft",
  "verification": "unverified",
  "evidenceOrigin": "vendor_claim",
  "checks": {
    "taskRelevance": "pending",
    "chineseTranslation": "pending",
    "chineseTitle": "pending"
  }
}
```

导入不冒充 AI 语义筛选、翻译或起标题。英文原题只能停留在候选区；后续需来源/任务核对、中文编辑与人工审核，才能由发布服务产生公开内容。本脚本始终创建 **0 条公开内容**。

## 测试与范围

`tests/import-source.test.ts` 的 8 项针对性测试通过，覆盖实际快照字段、重复幂等、内容修订、canonical 参数、来源/主机/凭据限制、canonical 语义冲突、许可/draft 拒绝、CLI 失败时原文件不变。目标文件 ESLint 通过。完整项目测试与构建由主线程另外执行，不能用这 8 项替代。

CLI 用临时文件再原子替换输出，适用于本地单写入者工作流；没有跨进程锁，不宣称它是并发队列或数据库导入事务。后续后台接入应把候选 schema 映射到 source_items，并由已有数据库队列和编辑服务接管并发、审核与发布；不能将这份候选 JSON 直接用作公开信息流。
