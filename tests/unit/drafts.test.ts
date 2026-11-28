import { describe, expect, it } from "vitest";
import { productDrafts } from "@/lib/drafts/products";
import { staticPages } from "@/lib/pages";
import { validatePageSeo } from "@/lib/seo";

describe("product drafts", () => {
  it("have valid, unique metadata within the editorial targets", () => {
    expect(validatePageSeo([...staticPages, ...productDrafts.map((p) => ({ ...p.seo, noindex: false }))]))
      .toEqual([]);
  });

  it("stay unindexed and out of the page registry", () => {
    for (const product of productDrafts) {
      expect(product.seo.noindex).toBe(true);
      expect(staticPages.map((p) => p.path)).not.toContain(product.seo.path);
    }
  });

  it("exclude the held cream, reviews and unverified claims", () => {
    expect(productDrafts.map((p) => p.slug).join()).not.toContain("cream");
    const copy = JSON.stringify(productDrafts.map(({ intro, sections }) => ({ intro, sections })));
    expect(copy).not.toMatch(/review|testimonial|supplier|catalogue|SPF ?45|fragrance-free/i);
  });
});
