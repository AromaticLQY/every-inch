import type { NextConfig } from "next";
import { POLICY } from "./src/lib/policy";

const SAFE = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // 别的网站只知道你从这里来，不知道你在这里搜过什么。
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  // 开发时的热更新要用 eval 和 websocket，只在正式包里加。
  ...(process.env.NODE_ENV === "production" ? [{ key: "Content-Security-Policy", value: `${POLICY}; frame-ancestors 'self'` }] : []),
];
/** 静态版：npm run build:static。带 .server 的页（后台、登录、接口）不进去，带 .static 的只有它要。 */
const still = process.env.EVERY_INCH_STATIC === "1", base = still ? process.env.EVERY_INCH_BASE ?? "" : "";
const config: NextConfig = {
  env: { NEXT_PUBLIC_STATIC: still ? "1" : "", NEXT_PUBLIC_BASE: base },
  pageExtensions: [still ? "static.ts" : "server.ts", ...(still ? [] : ["server.tsx"]), "tsx", "ts"],
  // 类型另有一步单独查，打静态版时不再查第二遍。
  ...(still ? { output: "export", basePath: base, typescript: { ignoreBuildErrors: true } } : {}),
  poweredByHeader: false,
  outputFileTracingRoot: process.cwd(),
  outputFileTracingIncludes: { "/*": ["./db/migrations/*.sql"] },
  // Runtime uploads/DB and development evidence never belong in a deployment bundle.
  outputFileTracingExcludes: { "/*": [
    "./.data/**/*", "./.git/**/*", "./.env*", "./evidence/**/*", "./docs/**/*",
    "./tests/**/*", "./fixtures/**/*", "./scripts/**/*", "./MASTER_PROMPT.txt",
    "./METHOD_REFERENCE.md", "./SOURCE_MANIFEST.json", "./README.md", "./AGENTS.md", "./tsconfig.tsbuildinfo",
  ] },
  // 静态版没有服务器，响应头和跳转都用不上，写了反而会报错。
  ...(still ? {} : { async headers() { return [{ source: "/:path*", headers: SAFE }, { source: "/:kind(icons|share)/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] }]; },
  async redirects() { return [
    { source: "/skills", destination: "/prompts", permanent: false },
    { source: "/workbench", destination: "/me/trials", permanent: false },
    { source: "/assistant", destination: "/methods", permanent: false },
    { source: "/all", destination: "/discover", permanent: false },
    { source: "/daily", destination: "/discover", permanent: false },
    { source: "/start", destination: "/routes", permanent: false },
    { source: "/me", destination: "/me/trials", permanent: false },
    // 没挑题，就去真正能比的那一页。
    { source: "/compare", missing: [{ type: "query", key: "evaluation" }], destination: "/versus", permanent: false },
    { source: "/privacy", destination: "/about#privacy", permanent: false },
    { source: "/methods/method-material-inbox", destination: "/methods/bookmark-kit", permanent: false },
    { source: "/methods/method-meeting-handoff", destination: "/methods/meeting-actions", permanent: false },
    { source: "/methods/method-report-decision-brief", destination: "/methods/data-brief", permanent: false },
    { source: "/methods/method-project-questions", destination: "/methods/interview-proposal", permanent: false },
  ]; } }),
};
export default config;
