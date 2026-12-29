import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminConsole } from "@/components/admin-console";
import { previewMode } from "@/server/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "内容维护", robots: { index: false } };
/** 只读的公开站没有后台，这个地址就当不存在。 */
export default function AdminPage() { if (previewMode()) notFound(); return <AdminConsole />; }
