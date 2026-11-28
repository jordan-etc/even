import { siteConfig } from "../config/site";
import type { PageSeo } from "../types/seo";

export interface RegisteredPage extends PageSeo {
  /** Date the page content last genuinely changed (YYYY-MM-DD). */
  lastModified: string;
}

export const homePage: RegisteredPage = {
  path: "/",
  type: "home",
  title: `${siteConfig.name} | Ecommerce in ${siteConfig.country.name}`,
  description: siteConfig.description,
  lastModified: "2026-11-28",
  lengthException: "Niche and keywords not yet supplied; text is not padded to meet length targets.",
};

/** Every implemented static page. Drives the sitemap, llms.txt and metadata tests. */
export const staticPages: readonly RegisteredPage[] = [homePage];
