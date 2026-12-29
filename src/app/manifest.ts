import type { MetadataRoute } from "next";
import { NAME, PITCH } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: NAME, short_name: NAME, description: PITCH, lang: "zh-CN", start_url: "/", display: "standalone", background_color: "#ffffff", theme_color: "#ffffff",
    icons: [{ src: "/icons/192.png", sizes: "192x192", type: "image/png" }, { src: "/icons/512.png", sizes: "512x512", type: "image/png" }, { src: "/icons/512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" }],
  };
}
