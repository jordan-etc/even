import { siteConfig } from "../config/site";
import { staticPages } from "./pages";
import { absoluteUrl } from "./utilities/url";

export function buildLlmsTxt(): string {
  const links = staticPages
    .filter((page) => !page.noindex)
    .map((page) => `- [${page.title}](${absoluteUrl(page.path)}): ${page.description}`);
  return [
    `# ${siteConfig.name}`, "",
    `> ${siteConfig.description}`, "",
    `Website: ${siteConfig.url}`, "",
    "## Pages", "",
    ...links, "",
    "## Reference", "",
    `- [Sitemap](${absoluteUrl("/sitemap.xml")})`, "",
  ].join("\n");
}
