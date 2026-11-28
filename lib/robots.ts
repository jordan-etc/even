import type { MetadataRoute } from "next";
import { absoluteUrl } from "./utilities/url";

/**
 * Crawl-blocked prefixes. /search, /thank-you, /login and /register stay crawlable
 * so that their noindex directive can be read.
 */
export const DISALLOWED_PATHS = ["/admin", "/api/", "/account", "/cart", "/checkout"] as const;

export const AI_AND_SEARCH_CRAWLERS = [
  "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-User", "Claude-SearchBot",
  "anthropic-ai", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot",
  "Applebot-Extended", "Bingbot", "CCBot", "Bytespider", "Amazonbot", "meta-externalagent",
  "DuckAssistBot",
] as const;

export function buildRobots(): MetadataRoute.Robots {
  return {
    // One shared group: a crawler with its own group would otherwise ignore the "*" restrictions.
    rules: [{ userAgent: ["*", ...AI_AND_SEARCH_CRAWLERS], allow: "/", disallow: [...DISALLOWED_PATHS] }],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
