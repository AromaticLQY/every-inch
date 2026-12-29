import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { CodeTwists, CostCalc, FamilyPicker, Ladder, NotePlot, ReadCalc, YearCalc, type LadderSet } from "@/components/note-tools";
import { RecordChart } from "@/components/record-chart";
import { ToolMark } from "@/components/tool-mark";
import { gaps } from "@/lib/history";
import { monthText } from "@/lib/dates";
import { round2 } from "@/lib/metrics";
import { ALL, META } from "@/lib/models";
import { bands, bargain, codeSets, codeSpread, examSpan, families, gains, homeChase, knowing, openChase, PER_CHAR, PRICED, rungs, savingOf, shifts, sized, startOf, stepDown, twists, windows, type Chase, type NoteId, type Twist } from "@/lib/notes";
import { money } from "@/lib/price";
import { holdLine, real, type Steady } from "@/lib/steady";
import { glue, hanzi, joinNames } from "@/lib/words";
import { PLANS } from "../../content/plans";

/** 一篇说明的三块：图，怎么办，说明不了什么。 */
export interface Body { picture: string; hint?: ReactNode; chart: ReactNode; extra?: ReactNode; doing: [string, ReactNode][]; limits: ReactNode[]; from: [string, string][]; }
const EPOCH: [string, string] = ["Epoch AI，综合指数和各项考试，CC BY 4.0", "https://epoch.ai/benchmarks"], ARENA: [string, string] = ["Arena 公开的盲测数据，CC BY 4.0", "https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset"], PRICES: [string, string] = ["models.dev，规格和接口价，MIT", "https://models.dev"];
const to = (slug: string, name: string) => <Link className="text-inline" href={`/models/${slug}`}>{name}</Link>;
const list = (items: ReactNode[]) => items.map((item, index) => <span key={index}>{index > 0 && "、"}{item}</span>);

function Bands() {
  const [low, high] = examSpan(), from = Math.floor(low / 10) * 10, until = Math.ceil(high / 10) * 10, x = (value: number) => `${round2((value - from) / (until - from) * 100)}%`;
  return <div className="bands"><h3>按价钱分成几档，各档考成什么样</h3><ul>{bands().map(band => <li key={band.label}><div><b>{band.label}</b><small>{band.count} 款</small></div>
    <span className="band-track" aria-hidden="true" style={{ "--a": x(band.worst.eci![0]), "--b": x(band.best.eci![0]) } as CSSProperties}><i /><em style={{ left: x(band.mid) }} /></span>
    <p>最好的是 {to(band.best.slug, band.best.name)}，{band.best.eci![0]}；中间那款 {band.mid.toFixed(0)}，最低 {band.worst.eci![0]}</p></li>)}</ul><p className="quiet">横条从这一档最低分拉到最高分，竖线是排在正中间的那款。左边是 {from} 分，右边是 {until} 分。</p></div>;
}
function Twists({ title, rows, of }: { title: string; rows: Twist[]; of: number }) {
  const x = (place: number) => `${round2((1 - (place - 1) / (of - 1)) * 100)}%`;
  return <section className="twists"><h3>{title}</h3><ul>{rows.map(row => { const a = x(row.exam), b = x(row.vote); return <li key={row.model.slug}><Link href={`/models/${row.model.slug}`}><ToolMark name={row.model.product} size={24} />{row.model.name}</Link><span className="twist-track" aria-hidden="true" style={{ "--a": row.exam > row.vote ? a : b, "--b": row.exam > row.vote ? b : a } as CSSProperties}><i data-kind="exam" style={{ left: a }} /><i data-kind="vote" style={{ left: b }} /></span><small>考试第 <b>{row.exam}</b>，盲测第 <b>{row.vote}</b></small></li>; })}</ul></section>;
}
function Lags({ chase, slow, fast }: { chase: Chase; slow: string; fast: string }) {
  return <div className="sheet-scroll"><table className="lag-sheet"><caption>最近六次刷新纪录，各慢多久</caption><thead><tr><th scope="col">{slow}</th><th scope="col">慢了</th><th scope="col">考到</th><th scope="col">{fast}哪款先到</th><th scope="col">发布</th></tr></thead><tbody>{chase.list.slice(-6).reverse().map(item => <tr key={item.step.name}><th scope="row">{item.step.name}</th><td><b>{item.months}</b> 个月</td><td>{item.step.score}</td><td>{item.first.name}<small>{monthText(item.first.date)}</small></td><td>{monthText(item.step.date)}</td></tr>)}</tbody></table></div>;
}

/** 国内榜首换人的次数，一次一格。实心的是真拉开了差距。 */
function Shifts({ list }: { list: Steady[] }) {
  return <div className="shifts"><h3>{hanzi(list.length)}项盲测，国内榜首各换了几次</h3><p className="quiet"><i data-real="" />拉开了差距<i />换是换了，分不出高下</p><ul>{list.map(item => { const side = item.home, scene = item.sheet.test.scenes[0]; return <li key={item.sheet.test.id}><b><Link href={`/picks/${scene}#steady`}>{item.sheet.test.label}</Link></b>
    <span role="img" aria-label={`换了 ${side.turns} 次，${real(side)} 次拉开了差距`}>{Array.from({ length: side.turns }, (_, at) => <i key={at} data-real={at < real(side) || undefined} />)}</span>
    <p>{holdLine(side)}</p></li>; })}</ul></div>;
}

const BODY: Record<NoteId, () => Body> = {
  yearly() {
    const shift = shifts();
    return {
      picture: "拖一下，看你用几个月，哪种付法省", chart: <YearCalc plans={PLANS.map(plan => ({ ...plan, start: startOf(plan), saving: savingOf(plan) }))} />, extra: <Shifts list={shift.list} />,
      doing: [["还没用过", "先用免费版。国内几家聊天的都有免费版，写东西、问问题多半够了。"], ["免费的总不够用", "按月付一个月。月底看看，这个月有几天真打开过它。"], ["连着三个月都离不开", "这时候再看年付。算算到期前还会不会用满，拿不准就接着按月。"], ["冲着榜首去的", `别为名次买年费。换了 ${shift.turns} 次榜首，有 ${shift.turns - shift.real} 次新旧两家分不出高下；真拉开差距的，多半在${joinNames(shift.list.slice(0, 2).map(item => item.sheet.test.label))}这几项。`], ["付之前", "看清楚到期会不会自动续、续多少。百度文库 2 元的体验卡，7 天后就按每月 30 元往下扣。"]],
      limits: ["只收了月付和年付都核到价的几家。Claude 年付更便宜，具体多少没核到，所以没列。", "豆包和智谱清言的月价是连续包月，会自动续费。智谱清言同一页上还写着另一个包月价，以付款页为准。", "Kimi、Gamma、Midjourney 是美元价，国内看到的可能不一样。首月折扣和活动价没算。", "盲测比的是模型的底子。会员多给的次数、速度和文件大小，这里比不出来。"],
      from: [["各家价格页和应用商店，12 月 13 日到 15 日看的", "/tools"], ARENA],
    };
  },
  lines() {
    const rows = families().map(family => { const down = stepDown(family), top = family.lines[0]; return { org: family.org, product: family.product, home: family.home, say: down ? `${glue(down.next.name, "比", down.top.name)} 少考 ${down.loses.toFixed(1)} 分，一份活从 ${money(down.top.cost!)} 降到 ${money(down.next.cost!)}。${down.loses < 5 ? "分数差得不多，先用它就好。" : "日常的活先用它，难题再往上换。"}` : `${top.name} 考得最好，也最便宜，直接用它。`, lines: family.lines.map(item => ({ slug: item.slug, name: item.name, eci: item.eci![0], cost: item.cost!, released: monthText(item.released) })) }; });
    return {
      picture: "选一家，看它在卖的几款差多少", chart: <FamilyPicker families={rows} span={examSpan()} />,
      doing: [["聊天、改稿子、翻译", "用会员里默认的那款就够。别为了名字响亮去换更贵的。"], ["写程序、读合同、做分析", "先用中间那款。答得不对，再拿同一句话去问旗舰，看差在哪里。"], ["接进程序，一天跑几千次", "从最小的那款试起，拿二十份真材料过一遍。合格就别往上换。"], ["分不清名字的时候", "带 Pro、Max、Opus 的多半大而贵，带 Flash、Mini、Lite、Haiku 的小而快。各家叫法不统一，看分和价最准。"]],
      limits: ["综合考试偏重推理和难题。文章写得好不好看，它看不出来，去查“写东西”那项盲测。", "会员里能用到哪几款、每天能问几次，各家常改，以软件里显示的为准。"], from: [EPOCH, PRICES],
    };
  },
  price() {
    const { dear, cheap, times } = bargain();
    return {
      picture: "每个点是一款，越靠左越便宜，越靠上考得越好", chart: <NotePlot models={ALL} x="cost" y="eci" />, extra: <Bands />,
      doing: [["先看虚线上的", `虚线上的每一款，同样的钱里没有考得更好的。离虚线远的，多花的钱没买到分数。`], ["贵出好几倍的，先问一句为什么", <>{to(dear.slug, dear.name)} 的价钱是 {to(cheap.slug, cheap.name)} 的 {times} 倍，综合考试没有更高。老型号的价钱往往没跟着降，换新的就省下了。</>], ["会员费另算", "这里是接口价，接进程序才按它付。手机上用的会员是包月，贵的型号通常限次数。"]],
      limits: ["想得久的型号，想的过程也收钱。同样一份活，实际账单可能是这里的好几倍。", "价钱没算批量折扣、缓存折扣和税。"], from: [EPOCH, PRICES],
    };
  },
  think() {
    const set = (id: "science" | "maths", label: string): LadderSet => { const gain = gains(id), rows = rungs(id).map(item => ({ slug: item.model.slug, name: item.model.name, points: item.points })); return { id, label, rows, say: `${gain.count} 款平均：从不想到想一点，多答对 ${Math.round(gain.first)} 个百分点；再开到最高，又多 ${Math.round(gain.rest)} 个。` }; };
    return {
      picture: "同一款开不同的档，考同一套题", chart: <Ladder sets={[set("science", "研究生理科题"), set("maths", "很难的数学题")]} />,
      doing: [["改句子、翻译、问常识", "关掉，或者用最低那档。答案差不多，快很多。"], ["算账、读合同、排计划", "开低档或中档。最划算的就是从不想到想一点这一步。"], ["卡了很久的难题", "开到最高，等几分钟也值。顺便让它说说哪一步最没把握。"], ["开关在哪", "手机和网页上找“思考”“深度思考”“推理”这几个字。接口里一般叫 reasoning effort。"]],
      limits: ["这里只有理科题和数学题，都有标准答案。写文章想得久会不会更好，没有这样的测试。", `数学题只有${hanzi(rungs("maths").length)}款从不想到想得最久都测过，看个方向就好。`, "想得久的那一档更慢，接口也更贵，因为想的过程按写收费。"], from: [EPOCH],
    };
  },
  code() {
    const sets = codeSets(), spread = codeSpread(), agent = sets[2], five = agent.all.filter(item => item.exam <= 5 && item.vote <= 5), ten = agent.all.filter(item => item.exam <= 10 && item.vote <= 10), both = five.length ? five : ten;
    return {
      picture: "同一款，写程序考试排第几，盲测排第几", hint: <span className="twist-key"><span data-kind="exam">写程序考试</span><span data-kind="vote">盲测</span></span>,
      chart: <CodeTwists sets={sets.map(set => ({ id: set.id, label: set.label, say: `${set.all.length} 款两边都有成绩。前十对上 ${set.shared} 款，名次相关 ${set.rho.toFixed(2)}，1 是完全一致，0 是毫不相干。`, rows: set.all.map(item => ({ slug: item.model.slug, name: item.model.name, product: item.model.product, exam: item.exam, vote: item.vote })) }))} />,
      doing: [["只是贴报错、要一段代码", `这种一问一答，盲测里第一名对上排在正中间的那款，一百次大约只赢 ${spread.win} 次。写整个程序就不同：第一名做成 ${spread.top}%，正中间那款只有 ${spread.mid}%。问一句的话，用手边顺手、便宜的就行。`], ["让它自己改项目、写完一个工具", <>看“自己改代码”那项盲测和写程序考试，两边都在前{five.length ? "五" : "十"}的：{list(both.map(item => to(item.model.slug, item.model.name)))}。先拿一件小活试，再交大的。</>], ["做个能点开的网页", <>看<Link className="text-inline" href="/?test=webdev">“做网页”那项盲测</Link>。挑的是做出来的样子，代码好不好改，还得自己看一眼。</>]],
      limits: ["写程序考试只有 15 个程序，每个用两种语言写，误差有十来个百分点，相邻几名分不出高下。", "考试开的是最高档，一题能连着跑好几天。平时开的档位低，差距是不是一样大，这里没有数据。", "“自己改代码”按大家实际用了多少来算分，和投票的算法不同。"], from: [EPOCH, ARENA],
    };
  },
  vote() {
    const twist = twists(), both = twist.all.filter(item => item.exam <= 10 && item.vote <= 10);
    return {
      picture: "同一款，考试排第几，盲测排第几", hint: <span className="twist-key"><span data-kind="exam">考试</span><span data-kind="vote">盲测</span></span>, chart: <div className="twist-pair"><Twists title="聊着顺手，考试没那么靠前" rows={twist.liked} of={twist.all.length} /><Twists title="考得很好，聊着没那么讨喜" rows={twist.passed} of={twist.all.length} /><p className="quiet">{twist.all.length} 款两边都有成绩，各排各的名次。越靠右名次越靠前。</p></div>,
      doing: [["有标准答案的活", "算数、查资料、写程序，先看考试分。说得好听没有用，对才有用。"], ["写给人看的东西", "文案、邮件、讲解，先看盲测。最好挑和你的事对得上的那一项，别只看总榜。"], ["不想费这个心", <>挑两边都在前十的：{list(both.map(item => to(item.model.slug, item.model.name)))}。</>]],
      limits: ["盲测挑的是更顺眼的。编得漂亮的假话，也可能被挑中。", "考试以英文题为主，中文用着怎么样，看“中文问答”那一项盲测。"], from: [EPOCH, ARENA],
    };
  },
  madeup() {
    const know = knowing();
    return {
      picture: "每个点是一款，越靠右知道得越多，越靠下编得越少", chart: <NotePlot models={know.list} x="facts" y="madeUp" />,
      doing: [["给它材料，让它只照着说", "写上“只用我给的材料，每句话后面标出在第几段”。标不出来的，多半是编的。"], ["准它说不知道", "加一句“材料里没有就写没有，别猜”。不说这句，它默认会给你一个答案。"], ["数字、人名、出处，逐个点回去看", "这三样最容易编，也最容易查。查三个就错一个的，整篇重来。"], ["新发生的事，让它联网", <>它学到某一天为止，之后的事靠猜。联网以后也要点开出处，做法在<Link className="text-inline" href="/picks/research">把一件事查明白</Link>。</>]],
      extra: <div className="note-why"><h3>为什么会这样</h3><p>它一个字一个字往下接，接的是“看起来最像的”，并不先去查是真是假。OpenAI 的研究人员在 2025 年的论文里又补了一条：考试只按答对算分，空着和答错一样是零分，于是模型学会了猜。会猜的分高，老实说不知道的反而吃亏。</p><p>所以知道得多的也会编。读得多，帮它答对冷知识；照着原文老实复述，是另外一种功夫，有的小型号反而做得更好。</p></div>,
      limits: ["编造率只考了一种情形：给一篇文章写摘要。聊天、写报告时编多少，没有这么大规模的测试。", "判对错的是另一个模型，它也会看走眼。摘要写得短的占便宜。"], from: [["Vectara，编造率排行，Apache 2.0", "https://github.com/vectara/hallucination-leaderboard"], EPOCH, ["《Why Language Models Hallucinate》，2025 年 9 月", "https://arxiv.org/abs/2509.04664"]],
    };
  },
  gap() {
    const chase = homeChase(), wall = gaps(), near = [...wall].sort((a, b) => b.last - a.last), zh = wall.find(item => item.sheet.test.id === "chinese");
    return {
      picture: "国内和国外，各自最好的那款考多少分", chart: <RecordChart slow={{ label: "国内", steps: chase.slow }} fast={{ label: "国外", steps: chase.fast }} today={META.fetchedAt} />, extra: <Lags chase={chase} slow="国内" fast="国外" />,
      doing: [["日常的活，国内的够用", <>落到具体的事上，差距没有考试那么大。{zh && `中文问答里，国内最好的和国外最好的放一起盲选，一百次大约选国内 ${zh.last} 次。`}{near[0] && near[0] !== zh && `差得最少的是“${near[0].sheet.test.label}”，${near[0].last} 次。`}</>], ["现在做不好的，过几个月再试", `按这两年的速度，国外今天的水平，国内大约 ${chase.usual} 个月后就有。把没做成的那句话存下来，到时候再问一遍。`], ["最难的题，差距是真的", "研究级的数学、很长的程序，慢几个月就是差一截。用得上又没法用国外的，多跑几遍、分步来。"]],
      limits: ["综合考试以英文题为主，国内型号在中文上的长处看不出来。", "有的国内型号没被收进去，比如豆包的新款，它们的进步这张图里没有。", "慢几个月说的是考到同样的分，和谁抄谁没有关系。"], from: [EPOCH, ARENA],
    };
  },
  open() {
    const chase = openChase(), sizes = sized().slice(0, 6);
    return {
      picture: "权重公开的和不公开的，各自最好的那款考多少分", chart: <RecordChart tone="plain" slow={{ label: "能自己装", steps: chase.slow }} fast={{ label: "只能在线用", steps: chase.fast }} today={META.fetchedAt} />,
      extra: <div className="sheet-scroll"><table className="lag-sheet"><caption>写明了大小的几款，自己装大约要多少内存</caption><thead><tr><th scope="col">型号</th><th scope="col">多大</th><th scope="col">压到 4 比特</th><th scope="col">综合考试</th></tr></thead><tbody>{sizes.map(({ model, size }) => <tr key={model.slug}><th scope="row">{to(model.slug, model.name)}</th><td>{size * 10} 亿参数</td><td>约 {Math.ceil(size / 2)} GB</td><td>{model.eci![0]}</td></tr>)}</tbody></table><p className="quiet">4 比特就是每个参数占半个字节，这里只算模型本身，跑起来还要再留几个 GB。名字里没写大小的旗舰，多半要一整台服务器，家里装不了。</p></div>,
      doing: [["材料不能出门，才值得自己装", "病历、合同、没公开的图纸，装在自己的机器上最踏实。只是图省钱，先算算电费和时间。"], ["先在网上试同一款", "多数权重公开的型号也有在线版。先试出它够用，再下载。"], ["下载前看一眼许可", "有的不许商用，有的限制公司大小。写在模型页的 License 那一栏。"]],
      limits: ["考试用的是完整版。压小以后会笨一点，笨多少要自己试。", "这条线里最强的几款太大，普通电脑跑不动。能装进家里的，比线上画的要弱。"], from: [EPOCH],
    };
  },
  context() {
    return {
      picture: "填上字数，看放不放得下", chart: <ReadCalc windows={windows()} perChar={PER_CHAR} />,
      doing: [["要紧的放开头或者结尾", "有研究测过：同样一条信息，放在一长串材料的开头和结尾，答对得多；夹在中间，明显变差。"], ["让它先抄原文，再回答", "写上“先把相关的原句抄出来，标明第几页，再回答”。抄不出来，就是没读到。"], ["太长就拆开", "一章一章读，每章让它写要点，最后把要点放在一起问。比一口气塞进去准。"], ["聊久了就开新的", "聊天记录也占地方。换话题时开个新对话，把要紧的结论贴过去。"]],
      limits: ["0.6 是 DeepSeek 文档里给的大致折算，别家差一些，英文又是另一个比例。", "标的是接口能读多少。手机和网页上传文件，另有大小和页数的限制。", "那篇研究做在 2023 年，新型号好了一些，放中间会漏的毛病没有根除。"], from: [PRICES, ["DeepSeek 文档，token 怎么算", "https://api-docs.deepseek.com/zh-cn/quick_start/token_usage"], ["《Lost in the Middle》，2023 年", "https://arxiv.org/abs/2307.03172"]],
    };
  },
  cost() {
    return {
      picture: "三个数填进去，每一款一个月要花多少", chart: <CostCalc perChar={PER_CHAR} models={PRICED.map(item => ({ slug: item.slug, name: item.name, product: item.product, home: item.home, eci: item.eci?.[0] ?? null, price: item.price! }))} />,
      doing: [["先拿二十份真材料跑一遍", "看账单上实际用了多少，再乘上次数。估出来的往往偏少，因为想的过程也算写。"], ["不变的放前面", "每次都要读的规定、商品资料放在最前面。很多家对重复读到的部分收得便宜得多，型号页的规格里写着。"], ["小的先答，答不好再转大的", "多数问题小号就能答。只把它拿不准的转给贵的，账单能差好几倍。"]],
      limits: ["没算批量折扣、缓存折扣、税和汇率。", "只按字数估。图片、声音另有算法。"], from: [PRICES, ["DeepSeek 文档，token 怎么算", "https://api-docs.deepseek.com/zh-cn/quick_start/token_usage"]],
    };
  },
};
export const bodyOf = (id: NoteId): Body => BODY[id]();
