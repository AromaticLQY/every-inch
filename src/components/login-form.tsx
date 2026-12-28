"use client";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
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
  return <div className="container account-page"><div className="account-login panel"><h1>登录</h1><p className="muted">不登录也能用全部方法。登录只是为了换台电脑还能看到记录。</p>{session?.readOnly ? <div className="notice warning"><strong>这个网址没有开账号</strong><p>记录会存在你自己的浏览器里，照常能用。</p><Link className="text-link" href="/me/trials">去我的记录</Link></div> : session?.user ? <div className="notice"><p>已登录：{session.user.name}</p><Link className="button" href={destination}>继续</Link></div> : <form onSubmit={event => void submit(event)} aria-describedby={error ? "login-error" : undefined}><label className="field">邮箱<input type="email" required maxLength={200} autoComplete="username" aria-describedby={error ? "login-error" : undefined} value={email} onChange={event => setEmail(event.target.value)} /></label><label className="field">密码<input type="password" required maxLength={200} autoComplete="current-password" aria-describedby={error ? "login-error" : undefined} value={password} onChange={event => setPassword(event.target.value)} /></label>{error && <p className="notice error" role="alert" id="login-error">{error}</p>}<button className="button" type="submit" disabled={busy || !session}>{busy ? "正在登录…" : "登录"}</button><p className="account-fine">账号由站长开，没有注册入口。</p></form>}<Link className="text-link" href="/methods">看所有方法</Link></div></div>;
}

