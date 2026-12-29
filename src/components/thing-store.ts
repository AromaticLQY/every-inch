"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { ThingDetail } from "@/lib/things";
import { inSite } from "@/lib/mode";

/** 做到哪了，只记在这台设备上。下次打开从这里接着。 */
export interface Progress { slug: string; label: string; /** 当时选的哪种情况、说的是用哪个。 */ case: string; say: string; /** 接下来该做第几步，从 0 数。 */ step: number; of: number; title: string; done: boolean; at: string; }
const KEY = "every-inch:things:v1", EVENT = "every-inch:things";
const NONE = "[]";
const raw = () => { try { return localStorage.getItem(KEY) ?? NONE; } catch { return NONE; } };
const good = (item: unknown): item is Progress => { const one = item as Progress; return Boolean(one) && typeof one.slug === "string" && typeof one.label === "string" && typeof one.say === "string" && typeof one.case === "string" && typeof one.title === "string" && typeof one.at === "string" && Number.isInteger(one.step) && Number.isInteger(one.of); };
const parse = (text: string): Progress[] => { try { const list: unknown = JSON.parse(text); return Array.isArray(list) ? list.filter(good).sort((a, b) => b.at.localeCompare(a.at)) : []; } catch { return []; } };
const watch = (update: () => void) => { addEventListener(EVENT, update); addEventListener("storage", update); return () => { removeEventListener(EVENT, update); removeEventListener("storage", update); }; };
const write = (list: Progress[]) => { try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, 40))); } catch { /* 存不下，这一次照样能用 */ } dispatchEvent(new Event(EVENT)); };
/** 最近做的排最前。服务器上不知道，先当没有。 */
export function useProgress(): Progress[] { const text = useSyncExternalStore(watch, raw, () => NONE); return useMemo(() => parse(text), [text]); }
export const readProgress = (slug: string) => parse(raw()).find(item => item.slug === slug);
export const saveProgress = (one: Omit<Progress, "at">) => write([{ ...one, at: new Date().toISOString() }, ...parse(raw()).filter(item => item.slug !== one.slug)]);
export const allProgress = () => parse(raw());
export const clearProgress = () => write([]);
export const dropProgress = (slug: string) => write(parse(raw()).filter(item => item.slug !== slug));

/** 一件事的情况和提示词，点到才取；鼠标移上去就先取。 */
const kept = new Map<string, ThingDetail | "fail">(), going = new Set<string>(), waiting = new Set<() => void>();
export function fetchThing(slug: string) {
  if (going.has(slug) || typeof kept.get(slug) === "object") return;
  going.add(slug);
  fetch(inSite(`/things/${slug}.json`)).then(answer => { if (!answer.ok) throw new Error(String(answer.status)); return answer.json() as Promise<ThingDetail>; }).then(detail => kept.set(slug, detail), () => kept.set(slug, "fail")).finally(() => { going.delete(slug); waiting.forEach(update => update()); });
}
if (typeof window !== "undefined") addEventListener("online", () => kept.forEach((detail, slug) => { if (detail === "fail") fetchThing(slug); }));
export const useThing = (slug: string | null) => useSyncExternalStore(update => { waiting.add(update); return () => { waiting.delete(update); }; }, () => slug ? kept.get(slug) : undefined, () => undefined);
