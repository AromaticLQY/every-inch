import type { Ask } from "./ask.ts";
import { testOf } from "./arena-tests.ts";
import { metricOf, type MetricId, type Model } from "./metrics.ts";

/** 型号库现在怎么看：横竖两把尺子、按什么排、筛了什么、钉了谁。 */
export interface Look { x: MetricId; y: MetricId; sort: MetricId; down: boolean; test: string; q: string; org: string; home: boolean; open: boolean; see: boolean; long: boolean; pins: string[]; }
export const LOOK_KEYS = ["x", "y", "sort", "up", "test", "q", "org", "home", "open", "see", "long", "pin"] as const;
export const MOST_PINS = 4;
/** 地址里写错的、对不上的，一律当没写。 */
export function readLook(ask: Ask, models: Model[]): Look {
  const one = (key: typeof LOOK_KEYS[number]) => ask(key)[0]?.slice(0, 200) ?? "", metric = (key: "x" | "y" | "sort", fallback: MetricId) => metricOf(one(key)) ? one(key) as MetricId : fallback, y = metric("y", "eci"), x = metric("x", "cost");
  return { x: x === y ? (y === "cost" ? "eci" : "cost") : x, y, sort: metric("sort", "eci"), down: one("up") !== "1", test: testOf(one("test"))?.medium === "text" ? one("test") : "chat", q: one("q"), org: models.some(item => item.org === one("org")) ? one("org") : "", home: one("home") === "1", open: one("open") === "1", see: one("see") === "1", long: one("long") === "1", pins: [...new Set(one("pin").split(","))].filter(slug => models.some(item => item.slug === slug)).slice(0, MOST_PINS) };
}
