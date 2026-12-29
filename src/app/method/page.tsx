import type { Metadata } from "next";
import Link from "next/link";
import { partOf } from "@/lib/all-boards";
import { dateText, FETCHED } from "@/lib/arena";
import { ALL_TESTS, TEST_GROUPS, testOf } from "@/lib/arena-tests";
import { METRICS } from "@/lib/metrics";
import { ALL, META } from "@/lib/models";
import { GRADE, type Grade } from "@/lib/picks";
import { GapMeter } from "@/components/gap-meter";
import { METHOD_LOG } from "../../../content/method-log";
import { PICKS } from "../../../content/picks";
import "@/app/styles/choose.css";

export const metadata: Metadata = { title: "分数怎么来的", description: "盲测怎么做、误差怎么看、价钱怎么算，哪些事这些分数说明不了。" };
const out = { target: "_blank", rel: "noopener noreferrer" };
const count = (grade: Grade) => new Set(PICKS.flatMap(pick => pick.evidence).filter(item => item.grade === grade).map(item => item.url)).size;
const USE: Record<Exclude<Grade, "blind">, string> = {
  open: "题目对得上你的事，就值得信。看清楚测的是哪个月的版本。",
  closed: "看个大概。没法自己核对，名次接近的别较真。",
  solo: "拿来发现“要注意什么”。分数本身别当真，更别拿它定要花钱的事。",
};

export default function MethodPage() {
  return <div className="container list-page">
    <header className="page-top"><h1>分数怎么来的</h1><p className="page-lead">这里的分数都不是我们打的。我们做的是挑出来源，按可信程度分好，再换成看得懂的话。</p></header>

    <section className="part" id="grades" aria-labelledby="grades-title"><header><h2 id="grades-title">先看是谁测的</h2><p>从上到下，越往下越要打折听。</p></header>
      <ul className="rows grades">
        <li><div><h3>大样本盲测</h3><small>{ALL_TESTS.length} 项</small></div><p>两份匿名答案摆在一起，真人挑更好的那份，挑完才知道是谁写的。每款少则几百票，多则上百万票。</p><p>首页的排名全部来自这里。想知道谁的底子好，先看它。</p></li>
        <li><div><h3>统一考试</h3><small>{ALL.length} 款型号</small></div><p>同一套题、同一种跑法，机构自己把各家的型号考一遍，按答对多少打分。这里用 Epoch AI 和 Vectara 的。</p><p>有标准答案的活，信它多过信盲测。它看不出好不好读。</p></li>
        {(Object.keys(USE) as (keyof typeof USE)[]).map(grade => <li key={grade}><div><h3>{GRADE[grade].name}</h3><small>{count(grade)} 份</small></div><p>{GRADE[grade].note}。</p><p>{USE[grade]}</p></li>)}
        <li><div><h3>官方说法、教程</h3></div><p>厂商自己写的，或者教人怎么用的。没有比较，也没有分数。</p><p>查价钱、查功能用它。好不好用，它说了不算。</p></li>
        <li><div><h3>我们的建议</h3></div><p>没人测过的地方，按常理给的办法。</p><p>每一条都标着“没有测评”。</p></li>
      </ul></section>

    <section className="part" aria-labelledby="gap-title"><header><h2 id="gap-title">差 60 分，到底差多少</h2><p>分数是从“谁赢了谁”倒推出来的，单看一个数没有意思，要看两款差多少。拖一下试试。</p></header><GapMeter /></section>

    <section className="part" aria-labelledby="read-title"><header><h2 id="read-title">图上的东西怎么看</h2></header><dl className="facts">
      <div><dt>点和横线</dt><dd>点是分数，横线是误差范围。票越少，线越长。</dd></div>
      <div><dt>名次 3–8</dt><dd>误差算进去，它最好能排第 3，最差排第 8。两款的横线碰到一起，我们就说分不出高下。</dd></div>
      <div><dt>对第一名 43%</dt><dd>和第一名放在一起盲选，一百次里大约有 43 次选它。50% 就是平手。</dd></div>
      <div><dt>一年走势</dt><dd>每月取一期，看它和当时最强的别家放在一起，一百次里被选中几次。虚线是 50 次，平手。两期的分数不能直接相减，因为榜单的零点会挪，所以只在同一期里比。</dd></div>
      <div><dt>一份活</dt><dd>读 100 万 token、写 10 万 token，按官网的接口价要多少美元。大约是读十来本书，再写出一本。模型动脑子的过程也按“写”收费，真用起来会更贵。你在手机上聊天，付的是会员费，和这个数不是一回事。</dd></div>
      <div><dt>虚线</dt><dd>划算线。线上的每一款，同样的钱里没有分更高的。</dd></div>
    </dl></section>

    <section className="part" aria-labelledby="limits-title"><header><h2 id="limits-title">这些事，分数说明不了</h2></header><div className="method-list">
      <h3>挑的人喜欢，不等于它说得对</h3><p>盲测选的是“看着更好的那份”。编得漂亮的假话也可能赢。要紧的数字和出处，还得自己点开看。</p>
      <h3>榜上的型号，不一定是你手机里那个</h3><p>参赛的多半是接口里的满血版，开足了思考时间。手机上的免费版，可能换成了小一号的。所以我们把型号全名写了出来。</p>
      <h3>大公司可能占便宜</h3><p>2025 年有一篇论文查出，少数公司能私下送好几个版本去测，挑成绩好的公开。<a href="https://arxiv.org/abs/2504.20879" {...out}>《The Leaderboard Illusion》</a>里有细节。所以名次挨着的，别当成真有差距。</p>
      <h3>除了中文问答，其余各国语言混在一起</h3><p>写小红书、写公文这种很中国的活，没有专门的盲测榜。我们用单篇测评补，并标出它有多可信。</p>
      <h3>没上榜，不等于不行</h3><p>WPS AI、Gamma、Midjourney 这样的成品工具不参加这种测试。空格就是空格，不按零分算。</p>
      <h3>快慢我们没有数据</h3><p>专门测速度的是 <a href="https://artificialanalysis.ai/" {...out}>Artificial Analysis</a>。它的数字不许转载，想看就去它那里。</p>
      <h3>我们自己还没测过任何一款</h3><p>题和评分办法准备好了，<Link href="/evaluations#own">都能看</Link>。真测过之后才会有我们的分。</p>
    </div></section>

    <section className="part" id="exams" aria-labelledby="exams-title"><header><h2 id="exams-title">型号库里的几把尺子</h2><p>盲测以外，还看考试、编造率和价钱。哪一把都不能单独说明“好”。</p></header><dl className="metric-list">{METRICS.filter(item => item.id !== "vote" && item.id !== "released").map(item => <div key={item.id}><dt>{item.label}</dt><dd>{item.asks}。<span>要打的折扣：{item.blind}。</span><a className="ref" href={item.href} {...out}>{item.source}</a></dd></div>)}</dl></section>

    <section className="part" id="tests" aria-labelledby="tests-title"><header><h2 id="tests-title">{ALL_TESTS.length} 项盲测各考什么</h2><p>点名字就能看那一项的榜。</p></header>{TEST_GROUPS.map(group => <section key={group.title} className="test-group"><h3>{group.title}</h3><div className="sheet-scroll" tabIndex={0} role="group" aria-label={`${group.title}，每项盲测的说明`}><table className="sheet tests-sheet"><thead><tr><th scope="col">项目</th><th scope="col">考的是什么</th><th scope="col">说明不了什么</th><th scope="col">哪一期</th></tr></thead><tbody>{group.ids.map(id => { const test = testOf(id)!, part = partOf(id)!; return <tr key={id}><th scope="row"><Link href={`/?test=${id}`}>{test.label}</Link></th><td data-name="考的是什么">{test.asks}</td><td data-name="说明不了什么">{test.blind}</td><td data-name="哪一期">{dateText(part.date)}，{part.total} 款</td></tr>; })}</tbody></table></div></section>)}</section>

    <section className="part" id="log" aria-labelledby="log-title"><header><h2 id="log-title">规矩改过几次</h2><p>会让名次或推荐变样的改动，都记在这里。</p></header><ol className="method-log">{METHOD_LOG.map(item => <li key={item.what}><time dateTime={item.date}>{dateText(item.date)}</time><p>{item.what}</p><p>{item.why}</p></li>)}</ol></section>

    <section className="part" aria-labelledby="from-title"><header><h2 id="from-title">数据从哪来，我们改了什么</h2></header><div className="method-list">
      <p>排名来自 Arena（原来叫 LMArena）<a href="https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset" {...out}>放在 Hugging Face 上的公开数据</a>，按 <a href="https://creativecommons.org/licenses/by/4.0/deed.zh-hans" {...out}>CC BY 4.0</a> 使用，{dateText(FETCHED)}取的。文字、联网和读文件这几项，用的是它去掉了篇幅和排版影响的那一版，答案写得长、排得花不会因此加分。</p>
      <p>分数、误差和票数一个没动。我们做了三件事：任何一项的前四十里有型号的公司都收，每家留最好的四款，再加上总榜前四十；把公司名换成你认得的产品名；按误差重新算了名次。往期每月取最后一期，每家只留最好的一款。</p>
      <p>综合考试和五套单项考试（冷知识、理科题、难数学、写整个程序、看照片挑错），来自 Epoch AI 的<a href="https://epoch.ai/benchmarks" {...out}>《Capabilities &amp; benchmarking》</a>，按 <a href="https://creativecommons.org/licenses/by/4.0/deed.zh-hans" {...out}>CC BY 4.0</a> 使用。单项考试只用它自己跑的，同一款取考得最好的那档。编造率来自 <a href="https://github.com/vectara/hallucination-leaderboard" {...out}>Vectara 的公开排行</a>（Apache 2.0），更新到 {dateText(META.madeUpAt)}。</p>
      <p>接口价和一次能读多长，来自 <a href="https://models.dev/" {...out}>models.dev</a>（MIT 许可）。对不上型号的，写“没查到”。</p>
    </div></section>
  </div>;
}
