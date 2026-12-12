"use client";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { accountApi, accountError, type SessionInfo } from "./account-api";
import "./personal-area.css";

export function LoginForm({ nextPath }: { nextPath: string }) {
  const [session, setSession] = useState<SessionInfo>();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { accountApi<SessionInfo>("/api/auth/session").then(setSession).catch(failure => setError(accountError(failure))); }, []);
  const destination = nextPath.startsWith("/") && !nextPath.startsWith("//") && !nextPath.includes("\\") ? nextPath : "/me/trials";
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try { await accountApi("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }); window.location.assign(destination); }
    catch (failure) { setError(accountError(failure)); } finally { setBusy(false); }
  }
  return <div className="container account-page"><div className="account-login panel"><LockKeyhole size={28} /><p className="eyebrow">只在保存账号记录时需要</p><h1>登录树莓派</h1><p className="muted">浏览方法和评测不需要账号。本地记录不会因为登录自动上传。</p>{session?.readOnly ? <div className="notice warning"><strong>当前为只读预览</strong><p>此环境没有启用持久账号服务。你仍可以浏览，并在本浏览器保存临时试用。完整账号与编辑流程可在本地运行环境使用。</p><Link className="text-link" href="/me/trials">先在本地记录一次<ArrowRight size={15} /></Link></div> : session?.user ? <div className="notice"><p>已登录：{session.user.name}</p><Link className="button" href={destination}>继续<ArrowRight size={16} /></Link></div> : <form onSubmit={event => void submit(event)} aria-describedby={error ? "login-error" : undefined}><label className="field">邮箱<input type="email" required maxLength={200} autoComplete="username" aria-describedby={error ? "login-error" : undefined} value={email} onChange={event => setEmail(event.target.value)} /></label><label className="field">密码<input type="password" required maxLength={200} autoComplete="current-password" aria-describedby={error ? "login-error" : undefined} value={password} onChange={event => setPassword(event.target.value)} /></label>{error && <p className="notice error" role="alert" id="login-error">{error}</p>}<button className="button" type="submit" disabled={busy || !session}>{busy ? "正在登录…" : "登录"}<ArrowRight size={16} /></button><p className="account-fine">账号由本站管理员创建。没有账号也可以使用方法库和本地试用记录。</p></form>}<Link className="text-link" href="/methods">返回找方法</Link></div></div>;
}

