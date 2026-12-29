# 寸有所长

手上有件事想交给 AI，不知道该开哪个？点一下，国内国外各给你一个，提示词也写好了，复制过去就能用。

### [打开就能用 →](https://aromaticlqy.github.io/every-inch)

不用注册，不用装东西，手机也能开。

![点“做 PPT”，左边是国内的 Kimi，右边是国外的 ChatGPT，按一下就复制好提示词并打开 Kimi](docs/images/use.gif)

我做它，是因为专业榜单看了不少，轮到自己要做 PPT，还是不知道该开哪个。

## 怎么用

1. 打开[首页](https://aromaticlqy.github.io/every-inch)，点一下你手上的事。写文案、改简历、看合同、做海报，常做的有 13 件。
2. 蓝色那边国内直接能用，橙色那边是国外的。挑一个，按“复制提示词，打开”。
3. 到那一家粘贴，把【】里的字换成你自己的。

往下滚还能说得更细：赶时间、公司只让用 WPS、材料不能传出去，答案会跟着变。

## 还能干什么

- **两三款里犹豫**：[把 Kimi 和 ChatGPT 摆在一起](https://aromaticlqy.github.io/every-inch/versus?t=kimi,chatgpt)，最多能摆四款。
- **国内要能开，还得免费**：[剩下 16 款](https://aromaticlqy.github.io/every-inch/tools?need=home&need=free)。
- **材料不能离开自己的电脑**：[看看你的电脑带得动哪款](https://aromaticlqy.github.io/every-inch/local)。
- **想一步一步照着做**：[11 篇做法](https://aromaticlqy.github.io/every-inch/methods)，写着准备什么、每一步怎么说、做完该长什么样。
- **只想要提示词**：[33 条，填空就能用](https://aromaticlqy.github.io/every-inch/prompts)。
- **学会了想接点活**：[13 条路](https://aromaticlqy.github.io/every-inch/routes)，写着怎么收钱、难在哪。

![Kimi、千问、豆包和 ChatGPT 摆在一起比](docs/images/versus.jpg)

## 分数是谁打的

不是我。排名大多来自 [Arena](https://arena.ai/leaderboard) 的盲测：真人看两份不写名字的答案，挑更好的那份。前几名差得太少的时候，页面上会直接写“分不出高下”。

每条结论下面都有出处和日期。只有一个人测过，就写只有一个人测过；没人测过，就写没有测评。

有两件事还没做到：我自己还没实测过任何一款；各家的快慢没有数据。

## 看到哪里不对

[开个 Issue](https://github.com/AromaticLQY/every-inch/issues/new)，写上哪一页、哪一句，再贴一个能打开的出处。产品改名、涨价、下线都很快，最容易过时的就是这些。

## 想自己改

装好 [Node.js 22](https://nodejs.org/)，然后：

```bash
git clone https://github.com/AromaticLQY/every-inch.git
cd every-inch
npm ci
npm run dev
```

打开 <http://localhost:3000>。数据都在仓库里，不用填密钥。

一件事一个文件，在 `content/picks/`。改完跑 `npm run validate`，漏写出处它会告诉你。想放一份到自己名下：Fork 以后在 Settings → Pages 里选 GitHub Actions，网站会自己建好。

账号和后台怎么开、数据怎么更新，看[开发说明](docs/development.md)。为什么这样设计，看[产品定义](docs/product-definition.md)。

## 许可

代码和我写的文字用 [MIT](LICENSE)。引用的数据和字体归各自的作者：

| 用在哪 | 来源 | 许可 |
| --- | --- | --- |
| 盲测名次 | [Arena](https://arena.ai/leaderboard) 公开数据 | CC BY 4.0 |
| 考试分 | Epoch AI, ‘Capabilities & benchmarking’, [epoch.ai/benchmarks](https://epoch.ai/benchmarks) | CC BY 4.0 |
| 编造率 | Vectara [hallucination-leaderboard](https://github.com/vectara/hallucination-leaderboard) | Apache 2.0 |
| 接口价和上下文长度 | [models.dev](https://models.dev/) | MIT |
| 标题字体 | 思源黑体（Noto Sans SC），裁过字 | SIL OFL 1.1，全文在 `public/fonts/OFL.txt` |

单篇测评只引用结论和分数，附了原文链接，[每条的来历在这里](docs/content-provenance.md)。产品名和商标归各自的公司，我和它们没有关系，也没收过钱。

---

## In English

**Every Inch** tells you which AI to open for the job in front of you. Tap a task (slides, a contract, a résumé, a poster), get one pick that works in mainland China and one from abroad, and copy a prompt that's ready to paste. [Open it](https://aromaticlqy.github.io/every-inch): nothing to install, no account. The site is in Chinese.

I had read plenty of leaderboards and still didn't know which app to open when I had slides to make.

Rankings come mostly from [Arena](https://arena.ai/leaderboard)'s blind votes. When the top models are too close to call, the page says so. I haven't run my own tests yet. Code is MIT; the data keeps its own licences, listed above.

The name comes from a Chinese proverb: a foot can be too short, an inch can be long enough.
