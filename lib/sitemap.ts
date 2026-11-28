import type { MetadataRoute } from "next";
import type { PageType } from "../types/seo";
import { staticPages, type RegisteredPage } from "./pages";
import { absoluteUrl } from "./utilities/url";

export const SITEMAP_URL_LIMIT = 50_000;

export type SitemapSource = Pick<RegisteredPage, "path" | "type" | "lastModified" | "noindex" | "canonicalPath"> & {
  /** Root-relative paths of genuine product images. */
  images?: readonly string[];
};

const PRIORITY: Record<PageType, number> = {
  home: 1, category: 0.9, subcategory: 0.9, landing: 0.9,
  product: 0.8, blog: 0.8, informational: 0.8, paginated: 0.8, utility: 0.8,
};

export function toSitemapEntries(sources: readonly SitemapSource[]): MetadataRoute.Sitemap {
  const entries = new Map<string, MetadataRoute.Sitemap[number]>();
  for (const page of sources) {
    const url = absoluteUrl(page.path);
    const isDuplicateView = page.canonicalPath !== undefined && absoluteUrl(page.canonicalPath) !== url;
    if (page.noindex || page.type === "utility" || isDuplicateView) continue;
    if (Number.isNaN(Date.parse(page.lastModified))) throw new Error(`Invalid lastModified for ${page.path}`);
    entries.set(url, {
      url,
      lastModified: page.lastModified,
      changeFrequency: "weekly",
      priority: PRIORITY[page.type],
      ...(page.images?.length ? { images: page.images.map((image) => absoluteUrl(image)) } : {}),
    });
  }
  return [...entries.values()];
}

/** Add category, product and blog providers here once genuine data exists. */
export async function getSitemapSources(): Promise<SitemapSource[]> {
  return [...staticPages];
}

export async function buildSitemap(): Promise<MetadataRoute.Sitemap> {
  const entries = toSitemapEntries(await getSitemapSources());
  if (entries.length > SITEMAP_URL_LIMIT) {
    throw new Error("Sitemap URL limit exceeded: split with generateSitemaps (see docs/seo-standards.md)");
  }
  return entries;
}
