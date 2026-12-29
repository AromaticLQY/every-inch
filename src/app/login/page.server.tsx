import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { previewMode } from "@/server/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "登录", robots: { index: false } };
/** 只读的公开站不开账号，直接去看存在浏览器里的记录。 */
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) { if (previewMode()) redirect("/me/trials"); const query = await searchParams; return <LoginForm nextPath={[query.next].flat()[0] ?? "/me/trials"} />; }
