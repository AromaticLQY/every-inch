import type { Metadata } from "next";
import { CrewBoard } from "@/components/crew-board";
import { getCatalog } from "@/lib/content";
import { askOf } from "@/lib/ask";
import { readCrew } from "@/lib/crew";
import { crews } from "@/lib/crew-data";
import { benchesOf } from "@/lib/critic";
import { detailOf } from "@/lib/things";
import "@/app/styles/crew.css";
import { queryOf } from "@/lib/mode";

export const metadata: Metadata = { title: "怎么搭配", description: "一件事拆成几步，每一步交给哪个 AI，做完交什么给下一步，什么时候一个就够。" };
export default async function StacksPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [raw, { products }] = await Promise.all([queryOf(searchParams), getCatalog()]), all = crews(products), { slug } = readCrew(askOf(raw), all);
  return <div className="container crew-page">
    <header className="page-top"><h1>一件事，几个 AI 怎么分工</h1><p className="page-lead">动手的和挑错的换两家，最后一步留给自己。谁上哪一步，先按盲测和测评排好了，不合适就换。</p></header>
    <CrewBoard crews={all} benches={benchesOf(products)} detail={detailOf(slug, products)!} />
    <section className="part" aria-labelledby="rule-title"><header><h2 id="rule-title">换手之前，先记住三条</h2></header><dl className="facts is-long">
      <div><dt>中间那份东西，存在自己手里</dt><dd>大纲、数字表、原话清单，先复制出来再给下一个。哪一步不满意，换掉那一个就行，不用从头来。</dd></div>
      <div><dt>查错的，只许它挑错</dt><dd>告诉它只列问题，不要重写。一改写，你就分不清哪句是原来的。</dd></div>
      <div><dt>换手会丢东西</dt><dd>格式、脚注、图表最容易丢。换一次，就对着上一份看一遍，数字从头核。</dd></div>
    </dl></section>
  </div>;
}
