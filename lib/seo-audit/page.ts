import { parse } from "node-html-parser";
import { siteConfig } from "../../config/site";
import { editorialPolicy } from "../seo";
import { validateJsonLd } from "../schema/validate";
import { absoluteUrl } from "../utilities/url";

export interface Finding { level: "error" | "warning" | "owner"; check: string; path: string; message: string }

export interface PageFacts {
  path: string;
  title: string;
  description: string;
  canonical?: string;
  noindex: boolean;
  links: string[];
  images: string[];
}

export interface PageContext {
  path: string;
  /** X-Robots-Tag response header. */
  robotsHeader?: string;
  /** False for preview builds, which are intentionally noindexed by header. */
  production: boolean;
  /** Intentional noindex (utility pages). */
  allowNoindex?: boolean;
  /** Expected canonical when it intentionally differs from the page itself. */
  canonicalPath?: string;
  lengthException?: boolean;
}

export function auditPage(html: string, context: PageContext): { facts: PageFacts; findings: Finding[] } {
  const root = parse(html);
  const findings: Finding[] = [];
  const add = (level: Finding["level"], check: string, message: string) =>
    findings.push({ level, check, path: context.path, message });
  const error = (check: string, message: string) => add("error", check, message);
  const meta = (selector: string) => root.querySelector(selector)?.getAttribute("content")?.trim() ?? "";

  const lang = root.querySelector("html")?.getAttribute("lang");
  if (lang !== siteConfig.language) error("language", `html lang is "${lang ?? ""}"`);

  const titles = root.querySelectorAll("head title");
  const title = titles[0]?.text.trim() ?? "";
  const description = meta('meta[name="description"]');
  if (!title) error("title", "missing title");
  if (titles.length > 1) error("title", "multiple titles");
  if (!description) error("description", "missing meta description");
  if (!context.lengthException && !context.allowNoindex) {
    for (const [check, value] of [["title", title], ["description", description]] as const) {
      const { min, max } = editorialPolicy[check];
      if (value && (value.length < min || value.length > max)) {
        add(editorialPolicy.lengthSeverity, check, `${value.length} characters (target ${min}-${max})`);
      }
    }
  }

  const noindex = /noindex/i.test(`${meta('meta[name="robots"]')} ${context.robotsHeader ?? ""}`);
  const metaNoindex = /noindex/i.test(meta('meta[name="robots"]'));
  if (!context.allowNoindex) {
    if (metaNoindex || (context.production && noindex)) error("indexing", "unintended noindex");
  }
  if (!context.production && !/noindex/i.test(context.robotsHeader ?? "")) {
    error("indexing", "non-production response lacks X-Robots-Tag: noindex");
  }

  const canonicals = root.querySelectorAll('link[rel="canonical"]');
  const canonical = canonicals[0]?.getAttribute("href");
  if (canonicals.length > 1) error("canonical", "duplicate canonical tags");
  if (!context.allowNoindex) {
    const expected = absoluteUrl(context.canonicalPath ?? context.path);
    if (!canonical) error("canonical", "missing canonical");
    else if (canonical.replace(/\/$/, "") !== expected) {
      error("canonical", `expected ${expected}, found ${canonical}`);
    }

    for (const property of ["og:title", "og:description", "og:url", "og:type", "og:site_name", "og:locale"]) {
      if (!meta(`meta[property="${property}"]`)) error("open-graph", `missing ${property}`);
    }
    for (const name of ["twitter:card", "twitter:title", "twitter:description"]) {
      if (!meta(`meta[name="${name}"]`)) error("twitter", `missing ${name}`);
    }
    for (const selector of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) {
      if (meta(selector)) continue;
      add(
        siteConfig.assets.defaultOgImage ? "error" : "owner",
        "social-image",
        `no social image (${selector.includes("twitter") ? "twitter:image" : "og:image"})`,
      );
    }
  }

  const headings = root.querySelectorAll("h1, h2, h3, h4, h5, h6");
  const h1Count = headings.filter((h) => h.tagName === "H1").length;
  if (h1Count !== 1) error("headings", `expected one h1, found ${h1Count}`);
  let previous = 0;
  const seen = new Set<string>();
  for (const heading of headings) {
    const level = Number(heading.tagName[1]);
    const text = heading.text.trim();
    if (!text) error("headings", `empty ${heading.tagName.toLowerCase()}`);
    if (level > previous + 1) add("warning", "headings", `level skips from h${previous} to h${level}`);
    const key = `${level}:${text.toLowerCase()}`;
    if (text && seen.has(key)) add("warning", "headings", `duplicate heading "${text}"`);
    seen.add(key);
    previous = level;
  }

  const images: string[] = [];
  for (const image of root.querySelectorAll("img")) {
    if (image.getAttribute("alt") === undefined) error("image-alt", `img without alt: ${image.getAttribute("src")}`);
    const src = image.getAttribute("src");
    if (src) images.push(src);
  }
  for (const selector of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) {
    if (meta(selector)) images.push(meta(selector));
  }
  for (const icon of root.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]')) {
    const href = icon.getAttribute("href");
    if (href) images.push(href);
  }

  for (const script of root.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      const data: unknown = JSON.parse(script.text);
      for (const message of validateJsonLd(data)) error("json-ld", message);
      const graph = (data as { "@graph"?: Record<string, unknown>[] })["@graph"] ?? [];
      for (const node of graph) {
        if (typeof node["@type"] !== "string" || !node["@type"].endsWith("Page") || node["@type"] === "FAQPage") continue;
        if (node.name !== title) error("json-ld-consistency", "page name differs from title");
        if (node.description !== description) error("json-ld-consistency", "description differs from metadata");
        if (canonical && node.url !== canonical.replace(/\/$/, "")) error("json-ld-consistency", "url differs from canonical");
      }
    } catch {
      error("json-ld", "invalid JSON");
    }
  }

  // Visible text and head metadata only: framework script payloads are excluded.
  const publicText = [
    root.querySelector("body")?.structuredText ?? "",
    ...root.querySelectorAll("meta").map((m) => m.getAttribute("content") ?? ""),
    ...root.querySelectorAll("a, link, img").map((e) => e.getAttribute("href") ?? e.getAttribute("src") ?? ""),
    title,
  ].join("\n");
  if (/\bTODO\b/.test(publicText)) error("placeholder", "unresolved TODO in output");
  if (/localhost|127\.0\.0\.1/.test(publicText)) error("localhost", "localhost URL in output");
  if (/\.vercel\.app/.test(publicText)) error("preview-domain", "preview domain in output");
  if (/(src|href)="http:\/\//.test(html.replace(/<script[\s\S]*?<\/script>/g, ""))) {
    error("mixed-content", "insecure http:// reference");
  }

  const links = root.querySelectorAll("a").map((a) => a.getAttribute("href") ?? "");
  for (const anchor of root.querySelectorAll("a")) {
    if (!anchor.text.trim() && !anchor.getAttribute("aria-label")) error("link-text", "link without accessible text");
  }
  const ids = new Set(root.querySelectorAll("[id]").map((e) => e.getAttribute("id")));
  for (const link of links) {
    if (link.startsWith("#") && !ids.has(link.slice(1))) error("links", `missing anchor target ${link}`);
  }

  return { facts: { path: context.path, title, description, canonical, noindex, links, images }, findings };
}

export function findDuplicates(pages: readonly PageFacts[]): Finding[] {
  const findings: Finding[] = [];
  for (const field of ["title", "description"] as const) {
    const seen = new Map<string, string>();
    for (const page of pages) {
      const value = page[field].toLowerCase();
      if (!value || page.noindex) continue;
      const other = seen.get(value);
      if (other) {
        findings.push({ level: "error", check: `duplicate-${field}`, path: page.path, message: `same as ${other}` });
      } else seen.set(value, page.path);
    }
  }
  return findings;
}
