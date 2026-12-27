import Link from "next/link";
import type { ReactNode } from "react";
import { Hint } from "@/components/hint";
import { metricOf, type MetricId } from "@/lib/metrics";
import { GLOSSARY } from "../../content/glossary";

/** 名词表里的一个词，点开看解释。只把这一个词的话传给浏览器。 */
export function Term({ id, children }: { id: string; children?: ReactNode }) {
  const word = GLOSSARY.find(item => item.id === id);
  if (!word) return <>{children}</>;
  return <Hint label={children ?? word.name} title={word.name} lines={[word.is, word.so]} more={word.note ? <Link href={`/learn/${word.note}`}>细看这一篇</Link> : <Link href={`/learn#${word.id}`}>全部名词</Link>} />;
}
/** 型号库的一把尺子：考什么，要打什么折扣，出处。 */
export function MetricHint({ id }: { id: MetricId }) {
  const metric = metricOf(id)!;
  return <Hint label={metric.label} title={metric.label} lines={[`${metric.asks}。`, `要打的折扣：${metric.blind}。`]} more={<a href={metric.href} target="_blank" rel="noopener noreferrer">{metric.source}</a>} />;
}
/** 一篇说明里提到的词。 */
export const wordsOf = (note: string) => GLOSSARY.filter(item => item.note === note);
