import type { Ask } from "./ask.ts";
import type { StepRole } from "./roles.ts";

/** 一件事几个 AI 怎么接力。这里只有类型和排人的规矩，浏览器里也用；数在 crew-data.ts 里拼。 */
export type CrewSide = "home" | "away";
export type Seat = "pick" | "chat" | "swap";
export interface Member { name: string; /** 哪家公司的。挑错的和动手的不能是同一家。 */ org: string; /** 凭什么是它：哪种情况选它，或者盲测第几。 */ when: string; because?: string; url?: string; free: boolean | null; }
export interface Leg { title: string; duty: StepRole | "soft"; /** 自己做的那几步，在哪做。 */ where: string; why: string; check: string; /** 做完交给下一步的东西。 */ hand: string; }
export interface Crew { slug: string; label: string; title: string; enough: string; critic: string; legs: Leg[]; picks: Record<CrewSide, Member[]>; }
export type Benches = Record<string, Record<CrewSide, Member[]>>;
export type Choice = Partial<Record<Seat, string>>;
export type Cast = Record<Seat, Member | null>;
export const CREW_KEYS = ["do", "from", "pick", "chat", "swap"] as const;
export function readCrew(ask: Ask, crews: Crew[]): { slug: string; side: CrewSide; choice: Choice } {
  const one = (key: typeof CREW_KEYS[number]) => ask(key)[0]?.slice(0, 40);
  return { slug: crews.find(item => item.slug === one("do"))?.slug ?? crews[0].slug, side: one("from") === "away" ? "away" : "home", choice: { pick: one("pick"), chat: one("chat"), swap: one("swap") } };
}
export const CHAT = "chinese";

export const seatsOf = (crew: Crew, benches: Benches, side: CrewSide): Record<Seat, Member[]> => ({ pick: crew.picks[side], chat: benches[CHAT][side], swap: benches[crew.critic][side] });
/** 排人。能少注册一个就少一个：选出来的那款会聊天，定主意也交给它；挑错的一定换一家。 */
export function castOf(seats: Record<Seat, Member[]>, choice: Choice = {}): Cast {
  const named = (seat: Seat) => seats[seat].find(item => item.name === choice[seat]), pick = named("pick") ?? seats.pick[0] ?? null, other = (item: Member) => item.org !== pick?.org;
  const asked = named("swap");
  return { pick, chat: named("chat") ?? seats.chat.find(item => !other(item)) ?? seats.chat[0] ?? null, swap: (asked && other(asked) ? asked : undefined) ?? seats.swap.find(other) ?? null };
}
export const memberAt = (leg: Leg, cast: Cast): Member | null => leg.duty === "self" || leg.duty === "soft" ? null : cast[leg.duty];
/** 整件事下来要用到哪几款，不重复。 */
export function accountsOf(crew: Crew, cast: Cast): Member[] {
  return [...new Map(crew.legs.flatMap(leg => { const one = memberAt(leg, cast); return one ? [[one.org, one] as const] : []; })).values()];
}
