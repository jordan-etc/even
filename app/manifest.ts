import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function manifest(): MetadataRoute.Manifest {
  const { assets } = siteConfig;
  return {
    name: siteConfig.name,
    short_name: siteConfig.name,
    description: siteConfig.description,
    lang: siteConfig.language,
    start_url: "/",
    display: "browser",
    icons: [...assets.icons],
    ...(assets.themeColor ? { theme_color: assets.themeColor } : {}),
  };
}
