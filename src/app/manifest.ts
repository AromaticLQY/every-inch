import type { MetadataRoute } from "next";
import { NAME, PITCH } from "@/lib/site";
import { inSite } from "@/lib/mode";

/** 打包时就定了，静态版要求写明。 */
export const dynamic = "force-static";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: NAME, short_name: NAME, description: PITCH, lang: "zh-CN", start_url: inSite("/"), display: "standalone", background_color: "#ffffff", theme_color: "#ffffff",
    icons: [{ src: inSite("/icons/192.png"), sizes: "192x192", type: "image/png" }, { src: inSite("/icons/512.png"), sizes: "512x512", type: "image/png" }, { src: inSite("/icons/512-maskable.png"), sizes: "512x512", type: "image/png", purpose: "maskable" }],
  };
}
