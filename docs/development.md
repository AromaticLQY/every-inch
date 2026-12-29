# 开发、账号和后台

给要改代码、要用后台的人看。只想知道这是什么、怎么打开，看[首页的说明](../README.md)。

产品定义见 `docs/product-definition.md`。首页的排名是 Arena 公开的真人盲测，数据在 `content/arena.data.ts`（往期在 `content/arena.history.ts`），用 `npm run data:arena` 更新；场景结论在 `content/picks/`，单篇测评的分数在 `content/boards.ts`，赚钱的路在 `content/ways.ts`，界面规则见 `docs/design-and-states.md`。十三件事的总览在 `/picks`，每件一页，比如 `/picks/deck`。开源工具在 `/open-source`，我们写的话在 `content/oss.ts`，收藏数和版本在 `content/oss.data.ts`，用 `npm run data:oss` 更新（查 GitHub 公开接口，不登录，约半分钟）。自己电脑能跑哪款模型在 `/local`（`content/local.ts`，`npm run data:local` 更新），三十三条提示词在 `/prompts`。

这次重构面向普通人的具体任务：找到方法、了解产品适用条件、查看同任务评测，再保存自己的试用。首页分三段：先问手上是什么事，点一块积木，马上给国内、国外各一个答案；接着填空、照做、说成没成；再往下是盲测的尺子。顶栏放五个常去的地方，其余在右上角“全部”里。型号库的数据在 `content/models.data.ts`，用 `npm run data:models` 更新；“看懂 AI”的结论在 `src/lib/notes.ts` 里现算。Ctrl K 打开即时搜索。每次推到 GitHub 会自动跑一遍测试和构建（`.github/workflows/check.yml`）。整份数据从 `/data/*.csv` 和 `/data/models.json` 下载，订阅地址是 `/feed.xml`（`src/lib/exports.ts`、`src/lib/feed.ts`）。旧 V22 工程与数据没有被覆盖，新源码独立实现。

当前交付是**可本地持久运行的重构应用**。公开浏览、方法和评测协议、真实账号权限、个人记录、管理编辑、队列、手工评测与证据复核均有实现。云端生产资源尚未接通，Vercel 模式明确只读；不要把它当成已上线的生产数据服务。

准备上线先看 `docs/release.md`，再跑 `npm run release:check`：它会说清楚还差什么。V1.0 按只读公开站开，不开账号和后台。

## 干净环境启动

当前优化与逐项验收见 `docs/iteration-20261212.md`；最终测试、HTTP、构建与类型检查记录在 `evidence/optimization-20261212/verification.json`。2026-12-14 已在本机 Edge 里检查五种宽度、深浅色和主要操作，见 `docs/acceptance.md`。

要 Node.js 22（`package.json` 里写死了 22.x，GitHub 上的检查也用它）；更新数据和 CSV 配方另需 Python 3。SQLite 使用 Node 自带模块，不需要另装数据库服务。安装要能连上 npm。命令都在仓库的根目录里运行。只是打开来看，`npm ci` 和 `npm run dev` 两步就够；下面多出来的两步是给账号和后台准备的。

```bash
npm ci
cp .env.example .env.local
npm run db:init
npm run dev
```

打开 http://localhost:3000 。无任何外部密钥也能浏览，不会自行调用付费模型。Web 和 worker 必须使用相同数据库与证据目录；下列管理脚本会读取 `.env.local`。Node CLI 提示该文件不存在时使用默认本地路径。

需要验证账号和后台时，在自己的终端设置长度至少 12 的本地测试密码，再创建本地账号：

```bash
read -r -s -p '本地测试密码（至少12位）: ' DEMO_ADMIN_PASSWORD
export DEMO_ADMIN_PASSWORD
npm run demo:seed
unset DEMO_ADMIN_PASSWORD
```

登录 `/login`：`editor@every-inch.local` 是本地管理员，`alice@every-inch.local`、`bob@every-inch.local` 是不同普通用户。脚本不会打印密码或重置已有账号。它拒绝在 production/只读环境创建账号。

另开一个终端运行持久队列 worker：

```bash
npm run worker
```

`npm run worker -- --once` 只领取一个任务。后台创建任务返回 202，不会把“已入队”显示为“已完成”。生产构建可用 `npm run build`，随后 `npm start`。首次数据库建立和每次升级会依次运行 `db/migrations/001`–`012`。

## 一份代码，两种版本

- 带服务器的：`npm run build`，有登录、后台和接口，每次访问现拼。
- 静态的：`npm run build:static`，打成文件，随便放哪儿都能开。开关是 `EVERY_INCH_STATIC=1`，网址前面那一截是 `EVERY_INCH_BASE`。

写页面时记住四条：

1. 只该出现在带服务器版本里的文件叫 `*.server.tsx` 或 `*.server.ts`，只给静态版的叫 `*.static.ts`（`next.config.ts` 里的 `pageExtensions`）。
2. 手写的站内地址过一遍 `inSite()`（`src/lib/mode.ts`），`Link` 不用。漏了 `tests/static.test.ts` 会拦。
3. 按地址里的条件换内容的页，正文放在 `src/views/`，页面里套一层 `<ByQuery>`。浏览器里读地址用 `useAddress()`。
4. 页面开头写 `await live()`，别写 `dynamic = "force-dynamic"`，那一句会让静态版打不成。

## 2026-12-11 低成本优化

- 任务搜索与成果展台、分组卡片和五项导航说明；颜色对比度按实际 CSS 计算。
- 中英文任务别名、多关键词检索、匹配理由和分页；搜索不调用付费模型。
- 目录热读缓存、跨进程失效与公开 API ETag；个人试用并发保护。
- 来源条件请求、失败退避、原文修订、资料时效与来源更新工作区。
- 后台按需加载、切换保留输入、超时和迟到响应保护；账号错误不再默默切本地。
- 干净安装修复、部署追踪排除非运行材料；附件每次校验权限，撤回后不复用公开缓存。

来源更新通过后台“来源更新”中的“检查到期来源”每次加入最多 5 个任务，仍需运行既有 worker。它不是自动定时服务。完整测量与边界见 `docs/optimization-20261211.md`。

## 前序重构能力

- 返回详情保留列表条件；详情先跟做再记录试用；旧版收藏读取真实历史快照。
- 比较页进入同任务方法；后台模型/套餐条件会更新前台工具资料，不改冻结评测条件。
- 来源原文、AI草稿与人工内容对照；采纳、退回、拒绝、归并、审核历史和最后有效版本撤回。
- 来源、实体和协议固定编辑版本；来源与协议并发测试确认同令牌仅一方成功。
- 维护扫描、费用与人工作业台账；未知留空，不混算币种、估算与实测、人工与等待。
- 私有测试包和评测正文分别核对公开权限；新协议材料默认私有，历史哈希不变。

## 从一个任务走完整条链

1. 首页选任务，进入 `/methods`；筛选条件保存在 URL，可分享和刷新。
2. 方法详情先看适合谁、材料、成果样例，再展开步骤和复制完整模板。样例注明原创示意，未测方法注明待实测。
3. 打开关联的场景评测，选择同协议 2–4 个候选。缺失结果保持空值，不生成赢家。
4. 保存方法或开始试用；匿名记录存本机，登录记录由服务端按 owner 隔离。进入 `/me/trials` 记录用时、结果、问题，也可导出和删除。
5. 管理者进入 `/admin`：创建固定测试包任务 → worker 建立运行 → 录入真实输出和获授权证据 → 记录评分依据 → 复核。fixture 始终注明演示，不能进入 live。

## 证据与实际验证

`docs/acceptance.md` 是本轮验收账本，区分软件验证、真实本地执行和未完成项。原始日志保存在 `evidence/`，测试不会调用外部模型。

```bash
npm run validate
npm test
npm run lint
npx tsc --noEmit
npm run build
npm run smoke:http
```

HTTP 验收脚本会启动独立生产服务器和新临时数据库，使用随机密码建立真实会话，再验证权限、个人记录、队列与证据复核；密码不保存。它需要先构建。测试数据只进入 `.data/http-*`，不会修改默认数据库。

实际执行过原创 Python CSV 配方：5 个不同案例，每例 3 次，15/15 自动规则检查通过。它是确定性本地脚本，**不是 ChatGPT、Claude 等产品评测**；没有人工效率基线、主观评分或正式发布。输入、预期输出、哈希和实际结果在 `fixtures/csv/` 与 `evidence/live-csv/`。可再次执行：

```bash
npm run eval:csv
```

再次执行会在默认本地数据库新增待复核运行，并输出到新的 batch 子目录；不会覆盖本轮原始证据。

## 内容维护与扩展

- 方法模板：`content/methods/_template.md`；结构定义：`src/lib/domain.ts`；首批内容：`content/catalog.ts`。
- 评测模板：`content/evaluations/_template.md`；55 份原创案例与 11 个任务协议在目录中。案例、输入和协议版本冻结，改内容应新建版本。
- 信源注册：`content/sources.yaml`；只有许可明确、域名允许的来源可自动抓取。未知事实、套餐和价格保留 unknown/null。
- 已有数据库通过 `/admin` 的版本编辑维护；修改种子文件不会默默覆盖已有库。`content/catalog.ts` 里新增的工具、来源和“最近变化”会自动补进已有库。已有的工具，没有人在 `/admin` 改过的会换成目录里的新内容，并留下一个新版本；有人改过的一条不动。新增初始内容先运行 `npm run validate`，裸断言会使构建失败。
- 开源来源导入示例见 `docs/import-source.md`。本轮真实导入一条官方版本元数据、重复导入跳过；只生成待审候选，未直接公开英文标题。
- DeepSeek 草稿适配器默认关闭，服务端只处理登记信源的文本。配置与调用上限见 `.env.example`、`docs/operations.md`。模型输出必须经过结构、中文标题、任务和引用校验，再由人工审核；不自动发布。

## 文档与限制

| 文件 | 内容 |
| --- | --- |
| `../MASTER_PROMPT.txt`、`../METHOD_REFERENCE.md` | 最早的需求 |
| `baseline.md`、`decision-log.md` | 旧版现状、保留和改变、迁移取舍 |
| `reverse-engineering.md` | AIBase/Futurepedia 实际公开操作与固定字段融合映射 |
| `architecture.md`、`api.md` | 数据关系、模块边界、消息流与接口权限 |
| `editorial-review.md`、`publication-boundaries.md` | 候选审核、出处与公开权限 |
| `catalog-admin.md`、`maintenance-ledger.md` | 模型套餐、维护和成本合同 |
| `design-and-states.md` | 视觉 token、页面状态与验收边界 |
| `operations.md` | worker、预算、备份恢复、回滚与故障处理 |
| `acceptance.md`、`requirement-traceability.md` | 实际检查、证据位置、未做与外部阻塞 |

本轮没有购买资源、连接生产数据库、调用付费模型或发布新站。真实 AI 产品效果与人工基线待相应账号/运行条件；视觉和键盘操作已在本机浏览器检查，Lighthouse 没有跑。本轮没有替换现有测试站；线上内容不能代表此次交付。
