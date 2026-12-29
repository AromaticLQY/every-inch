import type { MetadataRoute } from "next";
import { readSite } from "@/lib/site";

export const dynamic = "force-static";
export default function robots(): MetadataRoute.Robots {
  const { url } = readSite();
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin", "/login", "/me/", "/search", "/compare"] }, ...(url ? { sitemap: `${url}/sitemap.xml` } : {}) };
}
