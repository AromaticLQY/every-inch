import type { Catalog } from "./domain.ts";
import type { Quick, Starter } from "../components/start-here.tsx";
import { PICK_GROUPS, PICKS } from "../../content/picks.ts";
/** 十三件事，按全站同一个顺序，写上一共几步。 */
export const starters = (): Starter[] => PICK_GROUPS.flatMap(group => group.slugs).map(slug => { const pick = PICKS.find(item => item.slug === slug)!; return { slug, short: pick.short, steps: pick.steps.length }; });
/** 做完最快的五篇。 */
export const quickest = (catalog: Catalog): Quick[] => catalog.methods.flatMap(({ slug, title, output, taskId }) => { const minutes = catalog.tasks.find(task => task.id === taskId)?.minutes; return minutes ? [{ slug, title, output, minutes }] : []; }).sort((a, b) => a.minutes - b.minutes).slice(0, 5);
