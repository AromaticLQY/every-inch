"use client";

import { useSyncExternalStore } from "react";
import type { BoardFile } from "@/lib/model-types";
import { inSite } from "@/lib/mode";

/** 点到哪个榜取哪个，取过的留着。鼠标移上去就先取，点下去基本不用等。 */
const kept = new Map<string, BoardFile | "wait" | "fail">(), waiting = new Set<() => void>();
let turn = 0;
const tell = () => { turn++; waiting.forEach(update => update()); };
const watch = (update: () => void) => { waiting.add(update); return () => { waiting.delete(update); }; };
export function fetchBoard(id: string) {
  const now = kept.get(id); if (now && now !== "fail") return;
  kept.set(id, "wait"); tell();
  fetch(inSite(`/boards/${id}.json`)).then(answer => { if (!answer.ok) throw new Error(String(answer.status)); return answer.json() as Promise<BoardFile>; }).then(file => { kept.set(id, file); tell(); }).catch(() => { kept.set(id, "fail"); tell(); });
}
/** 断网时没取到的，网回来自己补上。 */
if (typeof window !== "undefined") addEventListener("online", () => kept.forEach((file, id) => { if (file === "fail") fetchBoard(id); }));
/** 没点过是 undefined，在取是 wait，没取到是 fail。 */
export function useBoard(id: string): BoardFile | "wait" | "fail" | undefined {
  return useSyncExternalStore(watch, () => kept.get(id), () => undefined);
}
/** 一次看好几个榜。 */
export function useBoards(ids: string[]): Record<string, BoardFile | "wait" | "fail" | undefined> {
  useSyncExternalStore(watch, () => turn, () => 0);
  return Object.fromEntries(ids.map(id => [id, kept.get(id)]));
}
