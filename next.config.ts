import type { NextConfig } from "next";
const config: NextConfig = {
  poweredByHeader: false,
  outputFileTracingRoot: process.cwd(),
  outputFileTracingIncludes: { "/*": ["./db/migrations/*.sql"] },
  // Runtime uploads/DB and development evidence never belong in a deployment bundle.
  outputFileTracingExcludes: { "/*": [
    "./.data/**/*", "./.git/**/*", "./.env*", "./evidence/**/*", "./docs/**/*",
    "./tests/**/*", "./fixtures/**/*", "./scripts/**/*", "./MASTER_PROMPT.txt",
    "./METHOD_REFERENCE.md", "./SOURCE_MANIFEST.json", "./README.md", "./AGENTS.md", "./tsconfig.tsbuildinfo",
  ] },
  async redirects() { return [
    { source: "/workbench", destination: "/me/trials", permanent: false },
    { source: "/assistant", destination: "/methods", permanent: false },
    { source: "/all", destination: "/discover", permanent: false },
    { source: "/daily", destination: "/discover", permanent: false },
    { source: "/start", destination: "/methods", permanent: false },
    { source: "/me", destination: "/me/trials", permanent: false },
    { source: "/about", destination: "/methods", permanent: false },
    { source: "/methods/method-material-inbox", destination: "/methods/bookmark-kit", permanent: false },
    { source: "/methods/method-meeting-handoff", destination: "/methods/meeting-actions", permanent: false },
    { source: "/methods/method-report-decision-brief", destination: "/methods/data-brief", permanent: false },
    { source: "/methods/method-project-questions", destination: "/methods/interview-proposal", permanent: false },
  ]; },
};
export default config;
