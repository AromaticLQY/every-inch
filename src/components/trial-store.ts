import type { Method, Trial } from "@/lib/domain";
import { accountApi, type SessionInfo } from "./account-api";

const TRIALS_KEY = "every-inch:trials:v1";
export type TrialNote = { status: Trial["status"]; minutes: number | null; result: string; conditions: string; steps: Record<string, boolean> };
/** 跟做台的“留记录”：已登录写进账号，否则只写在这个浏览器里。 */
export async function keepTrial(method: Method, note: TrialNote, key: string): Promise<"cloud" | "local"> {
  const session = await accountApi<SessionInfo>("/api/auth/session");
  if (session.user && !session.readOnly) {
    const record = await accountApi<Trial>("/api/me/trials", { method: "POST", headers: { "Idempotency-Key": key }, body: JSON.stringify({ methodId: method.id, methodVersion: method.version, conditions: note.conditions }) });
    await accountApi(`/api/me/trials/${encodeURIComponent(record.id)}`, { method: "PATCH", body: JSON.stringify({ ...note, expectedUpdatedAt: record.updatedAt }) });
    return "cloud";
  }
  const stored: unknown = JSON.parse(localStorage.getItem(TRIALS_KEY) || "[]");
  if (!Array.isArray(stored)) throw new Error("这个浏览器里的旧记录格式不对，没有覆盖。请先到“我的记录”导出备份。");
  const now = new Date().toISOString();
  localStorage.setItem(TRIALS_KEY, JSON.stringify([{ id: key, ownerId: "local", methodId: method.id, methodVersion: method.version, title: method.title, ...note, createdAt: now, updatedAt: now, methodSnapshot: method }, ...stored.filter(item => item?.id !== key)]));
  window.dispatchEvent(new Event("every-inch:changed"));
  return "local";
}
