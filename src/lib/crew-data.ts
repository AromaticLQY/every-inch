import { CRITIC, HANDS, SOFT } from "../../content/crew.ts";
import { PICKS } from "../../content/picks.ts";
import { anySheet } from "./all-boards.ts";
import { withBlind } from "./blind.ts";
import { member, productNamed } from "./critic.ts";
import { CHAT, type Crew, type CrewSide, type Member } from "./crew.ts";
import type { Product } from "./domain.ts";
import { roleOf } from "./roles.ts";
import { firstOf } from "./scenes.ts";
import { LEAD, ORDER, sameAsLead, split } from "./things.ts";
import { isAway } from "./tools.ts";

const ANY = "手上的聊天 AI", SIDES: CrewSide[] = ["home", "away"];
export function crewOf(slug: string, products: Product[]): Crew {
  const pick = withBlind(PICKS.find(item => item.slug === slug)!), sheet = anySheet(LEAD[slug].test)!, lead = split(sheet)!, usual = firstOf(pick), find = (name: string) => productNamed(name, products);
  const named = pick.conditions.filter(item => item.pick && item.pick !== ANY && find(item.pick)).map(item => ({ side: (isAway(item.pick!) ? "away" : "home") as CrewSide, rank: sameAsLead(item.pick, lead) ? 2 : item.id === usual.id ? 1 : 0, one: member(item.pick!, find(item.pick!), item.label, item.because) }));
  const from = Object.fromEntries(SIDES.map(side => {
    const own = named.filter(item => item.side === side), best = [...own].sort((a, b) => b.rank - a.rank).map(item => item.one), top = lead[side], product = find(top.product);
    const blind = product && !best.some(item => item.name.startsWith(top.product)) ? [member(top.product, product, `“${sheet.test.label}”盲测${side === "home" ? "国内" : "国外"}最靠前`)] : [];
    return [side, [...best, ...blind].filter((item, index, list) => list.findIndex(one => one.name === item.name) === index)];
  })) as Record<CrewSide, Member[]>;
  return {
    slug, label: pick.short, title: pick.title, enough: pick.enough.text, critic: CRITIC[slug] ?? CHAT,
    legs: pick.steps.map((step, index) => { const soft = SOFT[`${slug}:${index + 1}`]; return { title: step.title, duty: soft ? "soft" : roleOf(step.tool), where: soft ?? step.tool.replace(/^用/, ""), why: step.why, check: step.check, hand: HANDS[slug][index] }; }),
    picks: { home: from.home, away: [...from.away, ...from.home] },
  };
}
export const crews = (products: Product[]): Crew[] => ORDER.map(slug => crewOf(slug, products));
