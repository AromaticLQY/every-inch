"use client";

import { Bookmark, Check, Copy, LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { accountApi, type SessionInfo } from "./account-api";

type Saved = { id: string; version: number };
type SessionResponse = { data?: { user?: { id: string } | null; readOnly?: boolean } };
type CloudSaved = { methodId?: string; id?: string };
let sessionRequest: Promise<SessionResponse> | null = null;
let savedRequest: Promise<CloudSaved[]> | null = null;

function readSaved(): Saved[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem("every-inch:saved:v1") || "[]");
    return Array.isArray(data) ? data.filter((x): x is Saved => Boolean(x && typeof x === "object" && typeof x.id === "string" && Number.isInteger(x.version))) : [];
  } catch { return []; }
}

// Only simultaneous reads are shared; resolved account data is never cached across login changes.
function requestSession(): Promise<SessionResponse> {
  if (!sessionRequest) sessionRequest = accountApi<SessionInfo>("/api/auth/session").then(info => ({ data: info })).finally(() => { sessionRequest = null; });
  return sessionRequest;
}

function requestSaved(): Promise<CloudSaved[]> {
  if (!savedRequest) savedRequest = accountApi<CloudSaved[]>("/api/me/saved").then(rows => {
    if (!Array.isArray(rows)) throw new Error("暂时无法读取账号收藏");
    return rows;
  }).finally(() => { savedRequest = null; });
  return savedRequest;
}

export function CopyButton({ text, label = "复制提示词" }: { text: string; label?: string }) {
  const [status, setStatus] = useState("");
  async function copy() {
    try { await navigator.clipboard.writeText(text); setStatus("已复制"); }
    catch { setStatus("未能复制，请选中文字手动复制"); }
  }
  return <div className="copy-action"><button className="button secondary" type="button" onClick={() => void copy()}>{status === "已复制" ? <Check size={16} /> : <Copy size={16} />} {status === "已复制" ? status : label}</button>{status && <span className={status === "已复制" ? "sr-only" : undefined} role="status" aria-live="polite">{status}</span>}</div>;
}

export function FavoriteButton({ id, version, label, compact = false }: { id: string; version: number; label?: string; compact?: boolean }) {
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [cloud, setCloud] = useState(false);
  const [retry, setRetry] = useState(0);
  const accountMode = useRef<"unknown" | "local" | "cloud">("unknown");

  useEffect(() => {
    let live = true;
    let revision = 0;
    async function refresh() {
      const current = ++revision;
      try {
        const result = await requestSession();
        if (!live || revision !== current) return;
        const useCloud = Boolean(result.data?.user && !result.data.readOnly);
        accountMode.current = useCloud ? "cloud" : "local";
        setCloud(useCloud);
        if (useCloud) {
          const rows = await requestSaved();
          if (!live || revision !== current) return;
          setSaved(rows.some(row => row.methodId === id || row.id === id));
        } else setSaved(readSaved().some(row => row.id === id));
        setReady(true);
      } catch {
        if (!live || revision !== current) return;
        if (accountMode.current !== "local") {
          setReady(false);
          setNotice("暂时无法确认收藏状态，未切换保存位置。");
        } else {
          accountMode.current = "local";
          setCloud(false);
          setSaved(readSaved().some(row => row.id === id));
          setReady(true);
          setNotice("账号状态暂不可用；本次仅使用本地收藏。");
        }
      }
    }
    void refresh();
    const refreshFromEvent = () => { void refresh(); };
    const storageChanged = (event: StorageEvent) => { if (event.key === null || event.key === "every-inch:saved:v1") void refresh(); };
    window.addEventListener("every-inch:changed", refreshFromEvent);
    window.addEventListener("storage", storageChanged);
    return () => { live = false; window.removeEventListener("every-inch:changed", refreshFromEvent); window.removeEventListener("storage", storageChanged); };
  }, [id, retry]);

  async function toggle() {
    if (!ready || busy) return;
    setBusy(true); setNotice("");
    try {
      if (cloud) {
        await accountApi("/api/me/saved", { method: saved ? "DELETE" : "POST", body: JSON.stringify({ methodId: id, methodVersion: version }) });
        setSaved(!saved); setNotice(saved ? "已取消收藏" : "已保存到账号");
      } else {
        const rows = readSaved().filter(row => row.id !== id);
        if (!saved) rows.push({ id, version });
        localStorage.setItem("every-inch:saved:v1", JSON.stringify(rows));
        setSaved(!saved); setNotice(saved ? "已取消收藏" : "已保存在本浏览器");
      }
      window.dispatchEvent(new Event("every-inch:changed"));
    } catch (error) { setNotice(error instanceof Error ? error.message : "保存失败，请重试"); }
    finally { setBusy(false); }
  }
  return <div className={"favorite-action" + (compact ? " is-compact" : "")}><button type="button" className={compact ? "icon-button" : "button secondary"} aria-label={(saved ? "取消收藏" : "收藏方法") + (label ? "：" + label : "")} aria-pressed={saved} disabled={!ready || busy} onClick={() => void toggle()}>{busy ? <LoaderCircle size={16} className="spin" /> : saved ? <Check size={16} /> : <Bookmark size={16} />} {!compact && (saved ? "已收藏" : "收藏方法")}</button>{notice && <span className="action-notice" role="status">{notice}{!ready && <button type="button" className="button ghost" onClick={() => setRetry(value => value + 1)}>重试读取</button>}</span>}</div>;
}
