import type { Metadata } from "next";
import { siteConfig } from "../config/site";
import type { PageSeo } from "../types/seo";
import { absoluteUrl } from "./utilities/url";

export interface EditorialPolicy {
  title: { min: number; max: number };
  description: { min: number; max: number };
  lengthSeverity: "warning" | "error";
}

export const editorialPolicy: EditorialPolicy = {
  title: { min: 50, max: 60 },
  description: { min: 140, max: 160 },
  lengthSeverity: "warning",
};

export interface SeoIssue { severity: "error" | "warning"; path: string; message: string }

export function validatePageSeo(pages: readonly PageSeo[], policy = editorialPolicy): SeoIssue[] {
  const issues: SeoIssue[] = [];
  for (const field of ["title", "description"] as const) {
    const seen = new Map<string, string>();
    for (const page of pages) {
      const value = page[field].trim();
      const add = (severity: SeoIssue["severity"], message: string) =>
        issues.push({ severity, path: page.path, message });
      if (!value) {
        add("error", `missing ${field}`);
        continue;
      }
      if (/\bTODO\b/.test(value)) add("error", `${field} contains TODO`);
      if (page.noindex) continue;
      const key = value.toLowerCase();
      const other = seen.get(key);
      if (other) add("error", `duplicate ${field} (same as ${other})`);
      else seen.set(key, page.path);
      const { min, max } = policy[field];
      if ((value.length < min || value.length > max) && !page.lengthException) {
        add(policy.lengthSeverity, `${field} is ${value.length} characters (target ${min}-${max})`);
      }
    }
  }
  return issues;
}

export function buildMetadata(page: PageSeo): Metadata {
  const errors = validatePageSeo([page]).filter((i) => i.severity === "error");
  if (errors.length > 0) {
    throw new Error(`Invalid metadata for ${page.path}: ${errors.map((e) => e.message).join(", ")}`);
  }
  const canonical = absoluteUrl(page.canonicalPath ?? page.path);
  const source = page.image ?? siteConfig.assets.defaultOgImage;
  const images = source
    ? [{ url: absoluteUrl(source.path), width: source.width, height: source.height, alt: source.alt }]
    : undefined;
  const shared = {
    title: page.title,
    description: page.description,
    url: canonical,
    siteName: siteConfig.name,
    locale: siteConfig.ogLocale,
    images,
  };
  return {
    title: { absolute: page.title },
    description: page.description,
    alternates: { canonical },
    robots: page.noindex ? { index: false, follow: true } : { index: true, follow: true },
    // Next.js has no "product" Open Graph type; products use "website".
    openGraph:
      page.type === "blog"
        ? { ...shared, type: "article", publishedTime: page.publishedTime, modifiedTime: page.modifiedTime }
        : { ...shared, type: "website" },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title: page.title,
      description: page.description,
      images,
    },
  };
}
