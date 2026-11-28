import { describe, expect, it } from "vitest";
import { staticPages } from "@/lib/pages";
import { buildMetadata, editorialPolicy, validatePageSeo } from "@/lib/seo";
import { toSitemapEntries } from "@/lib/sitemap";
import { formatCurrency } from "@/lib/utilities/format";
import { absoluteUrl, slugify } from "@/lib/utilities/url";
import type { PageSeo } from "@/types/seo";

// Isolated fixtures; none of these are published routes.
const page: PageSeo = { path: "/fixture", type: "informational", title: "Fixture title", description: "Fixture description" };

describe("URLs", () => {
  it("normalises canonical URLs", () => {
    expect(absoluteUrl("/")).toBe("https://eventone.pk");
    expect(absoluteUrl("/a/?utm_source=x&page=2&gclid=1#top")).toBe("https://eventone.pk/a?page=2");
  });
  it("rejects external input", () => {
    expect(() => absoluteUrl("//evil.com")).toThrow();
    expect(() => absoluteUrl("https://evil.com")).toThrow();
  });
  it("slugifies", () => expect(slugify("  Café & Crème 2 ")).toBe("cafe-creme-2"));
  it("formats the configured currency without rounding", () => {
    expect(formatCurrency(10)).toMatch(/(Rs|PKR)\D*10$/);
    expect(formatCurrency(1572.5)).toContain("1,572.50");
  });
});

describe("metadata", () => {
  it("is valid for every registered page", () => {
    expect(validatePageSeo(staticPages).filter((i) => i.severity === "error")).toEqual([]);
  });
  it("fails on missing, duplicate and TODO values", () => {
    expect(() => buildMetadata({ ...page, title: " " })).toThrow(/missing title/);
    expect(() => buildMetadata({ ...page, description: "TODO" })).toThrow(/TODO/);
    expect(validatePageSeo([page, { ...page, path: "/b" }]).filter((i) => i.severity === "error")).toHaveLength(2);
  });
  it("applies the length policy and honours exceptions", () => {
    expect(validatePageSeo([page]).map((i) => i.severity)).toEqual(["warning", "warning"]);
    expect(validatePageSeo([page], { ...editorialPolicy, lengthSeverity: "error" })[0]?.severity).toBe("error");
    expect(validatePageSeo([{ ...page, lengthException: "documented" }])).toEqual([]);
  });
  it("builds canonical, robots, Open Graph and Twitter values", () => {
    expect(buildMetadata({ ...page, path: "/fixture?page=2" })).toMatchObject({
      alternates: { canonical: "https://eventone.pk/fixture?page=2" },
      robots: { index: true },
      openGraph: { locale: "en_PK", siteName: "Eventone", type: "website" },
      twitter: { card: "summary" },
    });
    expect(buildMetadata({ ...page, noindex: true }).robots).toMatchObject({ index: false });
  });
  it("uses a large card when an image exists", () => {
    const image = { path: "/fixture.png", width: 1200, height: 630, alt: "Fixture" };
    expect(buildMetadata({ ...page, type: "blog", image })).toMatchObject({
      openGraph: { type: "article" },
      twitter: { card: "summary_large_image" },
    });
  });
});

describe("sitemap entries", () => {
  const source = { path: "/c", type: "category" as const, lastModified: "2026-01-02" };
  it("applies conventions and removes non-indexable or duplicate URLs", () => {
    const entries = toSitemapEntries([
      source,
      { ...source, path: "/c/?utm_source=x" },
      { ...source, path: "/n", noindex: true },
      { ...source, path: "/c?sort=price", canonicalPath: "/c" },
      { ...source, path: "/p", type: "product", images: ["/p.webp"] },
    ]);
    expect(entries.map((e) => [e.url, e.priority])).toEqual([
      ["https://eventone.pk/c", 0.9], ["https://eventone.pk/p", 0.8],
    ]);
    expect(entries[1]?.images).toEqual(["https://eventone.pk/p.webp"]);
  });
  it("rejects invalid dates", () => {
    expect(() => toSitemapEntries([{ ...source, lastModified: "soon" }])).toThrow();
  });
});
