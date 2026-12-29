"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useAddress } from "./address";
import { PersonalArea } from "./personal-area";

/** 从一篇做法点“记一次试用”进来，地址里带着是哪一篇、第几版。 */
export function TrialsArea(props: Pick<ComponentProps<typeof PersonalArea>, "methods" | "starters">) {
  const query = useAddress(), method = query.get("method") ?? undefined, asked = query.get("version"), version = asked && /^\d+$/.test(asked) ? Number(asked) : undefined;
  if (asked && (!version || !Number.isSafeInteger(version))) return <div className="container account-page"><section className="panel empty-state"><h1>方法版本号无效</h1><p>没有替换成其他版本。请回到方法详情，再开始试用。</p><Link className="button secondary" href="/methods">看所有方法</Link></section></div>;
  return <PersonalArea key={`${method ?? ""}@${version ?? ""}`} {...props} initialMethod={method} initialVersion={version} tab="trials" />;
}
