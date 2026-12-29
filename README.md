# 寸有所长

尺有所短，寸有所长：没有一款 AI 样样都好，做 PPT 拿手的，看合同未必。

**手上有件事，该用哪个 AI？** 点一下是什么事，马上给答案：国内用哪个、国外用哪个，怎么搭配，一步步怎么做。每个结论都写着凭什么、哪天核对的。

![首页：十三件常做的事，点一块就有答案](docs/images/home.jpg)

比如点“做 PPT”，屏幕分成两半。蓝的是国内直接能用的，橙的是国外的。上面的数来自真人盲选：两份答案不写名字，摆在一起一百次，大约选中它几次。

![点了“做 PPT”以后：国内 Kimi，国外 ChatGPT](docs/images/answer.jpg)

## 能拿它做什么

| 你想 | 去哪一页 | 那里有什么 |
| --- | --- | --- |
| 知道一件事该用谁 | 按事情选 `/picks` | 13 件常做的事，分成 95 种情况。同样是做 PPT，赶时间和要讲透，答案不同 |
| 在几款里挑一个 | 摆一起比 `/versus` | 最多四款放在同一把尺子上，可以只看分得出高下的那几项 |
| 按条件筛 | 工具库 `/tools`、型号库 `/models` | 国内能不能直接用、有没有免费版、能不能商用；151 款型号的考试分、盲测和价钱 |
| 照着做出来 | 照着做 `/methods`、提示词 `/prompts` | 要准备什么、每一步怎么说、做完长什么样；33 条提示词填空就能用 |
| 把几款搭起来 | 怎么搭配 `/stacks` | 谁先谁后，每一步交给下一步什么 |
| 材料不能外传 | 自己电脑能跑哪款 `/local` | 拉一下内存的尺子，看装得下的里面谁最强 |
| 学会以后接点活 | 学会和赚钱 `/routes` | 13 条路，怎么收钱、难在哪、这周先试哪一步 |

<table>
<tr><td width="50%"><img src="docs/images/scene.jpg" alt="做汇报 PPT 的页面：左边选最在意哪一点，右边马上换成对应的测评"></td><td width="50%"><img src="docs/images/versus.jpg" alt="Kimi、千问、豆包和 ChatGPT 摆在一起比"></td></tr>
<tr><td>先说最在意哪一点，答案跟着换</td><td>四款摆在一起，谁强在哪一眼看完</td></tr>
</table>

## 在自己电脑上打开

先装好 [Node.js 22](https://nodejs.org/) 和 [Git](https://git-scm.com/)，再打开终端，一行一行运行：

```bash
git clone https://github.com/AromaticLQY/every-inch.git
cd every-inch
npm ci
npm run dev
```

看到 `Ready` 以后，用浏览器打开 <http://localhost:3000>。

不用注册，不用填密钥，也不会去调用要花钱的模型：所有数据都在仓库里。想关掉，在终端里按 `Ctrl + C`。

**打不开的时候：**

- 提示 3000 端口被占用：把最后一行换成 `npm run dev -- --port 3001`，再打开 <http://localhost:3001>。
- `npm ci` 提示 Node 版本不对：运行 `node -v` 看一眼，开头要是 `v22`。
- 第一次点开一页会慢几秒，是在现场编译，第二次就快了。

## 答案凭什么

从上到下，越往下越要打折听，页面上每一条都标着是哪一种：

1. **大样本盲测**，35 项。真人看两份匿名答案，挑更好的。分不出高下的，我们就写分不出，不硬排第一。
2. **统一考试**。机构用同一套题把各家型号考一遍。
3. **单篇测评**，31 份。每份都写着谁测的、怎么测的、可信到什么程度。
4. **我们的建议**。没人测过的地方，按常理给，标着“没有测评”。

**还没做到的，先说清楚：** 我们自己还没有实测过任何一款，题和评分办法准备好了，分数还没有。快慢没有数据。线上版本还没开，现在要自己下载来看。

以上数字是 2026 年 12 月 29 日的，页面上的会跟着数据变。

## 想改、想补

- **哪个结论不对，或者过时了**：开一个 Issue，写上是哪一页、哪一句，附上能打开的出处。
- **改一件事的答案**：内容在 `content/picks/`，一件事一个文件。
- **更新数据**：`npm run data:arena`（盲测）、`data:models`（型号）、`data:oss`（开源工具）、`data:local`（本地模型），需要 Python 3。
- **改完先查一遍**：`npm run validate`、`npm test`、`npm run lint`、`npm run build`。没写出处的结论，`validate` 会拦下来。

```text
content/      内容和数据：场景、方法、工具、盲测、型号
src/app/      每一页
src/lib/      怎么算名次、怎么从数据写成一句话
src/server/   账号、后台和审核，只在本机用
scripts/      取数据、查内容、裁字体
tests/        自动测试
docs/         产品定义、设计规则、每一轮的验收记录
```

技术上是 Next.js 16、React 19、TypeScript，样式手写，数据库用 Node 自带的 SQLite。账号、后台和队列怎么开，看 [docs/development.md](docs/development.md)；为什么这样做产品，看 [docs/product-definition.md](docs/product-definition.md)。

## 许可

代码和我们自己写的文字用 [MIT 许可](LICENSE)：可以用、可以改、可以商用，保留版权声明就行。

下面这些属于各自的作者，不在 MIT 之内，转用时按他们的许可署名：

| 用在哪 | 来源 | 许可 |
| --- | --- | --- |
| 盲测名次 | [Arena](https://arena.ai/leaderboard) 公开数据 | CC BY 4.0 |
| 考试分 | Epoch AI, ‘Capabilities & benchmarking’, [epoch.ai/benchmarks](https://epoch.ai/benchmarks) | CC BY 4.0 |
| 编造率 | Vectara [hallucination-leaderboard](https://github.com/vectara/hallucination-leaderboard) | Apache 2.0 |
| 接口价和上下文长度 | [models.dev](https://models.dev/) | MIT |
| 标题字体 | 思源黑体（Noto Sans SC），裁过字 | SIL OFL 1.1，全文在 `public/fonts/OFL.txt` |

单篇测评只引用结论和分数，附原文链接，没有转载全文。每一条的来历见 [docs/content-provenance.md](docs/content-provenance.md)。

各家产品的名字和商标归各自公司，本项目和它们没有关系，也没有收钱排名。

## In English

**Every Inch** (寸有所长) is a Chinese-language site that answers one question: *for the task in front of me, which AI should I use, and how?* It covers 13 everyday tasks, with one pick that works in mainland China and one from abroad, backed by large-sample blind votes and dated sources. The name comes from a proverb: a foot can be too short, an inch can be long enough; every AI is good at something. Run `npm ci && npm run dev` with Node.js 22 and open <http://localhost:3000>. No keys, no sign-up. Code is MIT-licensed; third-party data keeps its own licences (table above).
