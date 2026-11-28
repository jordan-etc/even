import { describe, expect, it } from "vitest";
import { productDrafts } from "@/lib/drafts/products";
import { staticPages } from "@/lib/pages";
import { validatePageSeo } from "@/lib/seo";

describe("product drafts", () => {
  it("cover four products with valid, unique metadata", () => {
    expect(productDrafts).toHaveLength(4);
    expect(validatePageSeo([...staticPages, ...productDrafts.map((p) => ({ ...p.seo, noindex: false }))]))
      .toEqual([]);
  });

  it("stay unindexed and out of the page registry", () => {
    for (const product of productDrafts) {
      expect(product.seo.noindex).toBe(true);
      expect(staticPages.map((p) => p.path)).not.toContain(product.seo.path);
    }
  });

  it("start with the only H1 and contain no review sections", () => {
    for (const { sections } of productDrafts) {
      expect(sections.map((s) => s.level === 1)).toEqual(sections.map((_, i) => i === 0));
      expect(sections.map((s) => s.heading).join()).not.toMatch(/review|testimonial/i);
    }
  });

  it("shows the DRAP alert and no price block for the held cream", () => {
    const cream = productDrafts.find((p) => p.slug.includes("cream"));
    expect(cream?.holdNotice?.text).toContain("12706");
    expect(cream?.prices).toEqual([]);
  });
});
