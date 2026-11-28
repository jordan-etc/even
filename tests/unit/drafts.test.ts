import { describe, expect, it } from "vitest";
import { deliveryInfo } from "@/lib/drafts/delivery";
import { about, FEATURED_SLUG, HERO_SLUGS, howItWorks, productRanges, spotlight } from "@/lib/drafts/home";
import { productDrafts } from "@/lib/drafts/products";
import { staticPages } from "@/lib/pages";
import { validatePageSeo } from "@/lib/seo";

describe("home page draft", () => {
  const bySlug = new Map(productDrafts.map((p) => [p.slug, p]));
  const promoted = [
    FEATURED_SLUG,
    HERO_SLUGS.main,
    HERO_SLUGS.side,
    spotlight.slug,
    ...Object.values(about.photos),
    ...howItWorks.photos,
    ...productRanges.flatMap((r) => r.slugs),
  ];

  it("promotes only existing products that are not on hold", () => {
    for (const slug of promoted) {
      expect(bySlug.get(slug), slug).toBeDefined();
      expect(bySlug.get(slug)?.holdNotice, slug).toBeUndefined();
    }
  });

  it("names only ingredients from the owner's ingredient sections", () => {
    for (const { slugs, ingredients } of productRanges) {
      const text = bySlug.get(slugs[0]!)?.sections.find((s) => s.heading.includes("Ingredients"))?.text;
      for (const ingredient of ingredients) expect(text?.toLowerCase(), ingredient).toContain(ingredient.toLowerCase());
    }
  });

  it("keeps delivery figures in step with the owner's wording", () => {
    expect(deliveryInfo.freeShipping).toContain(`PKR ${deliveryInfo.freeShippingFrom.toLocaleString("en-US")}`);
    expect(deliveryInfo.returns).toContain(`within ${deliveryInfo.replacementDays} days`);
  });
});

describe("product drafts", () => {
  it("cover five pages with valid, unique metadata", () => {
    expect(productDrafts).toHaveLength(5);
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

  it("lists both tablet strengths as variants, each with its own page and price", () => {
    const tablets = productDrafts.filter((p) => p.slug.includes("tablets"));
    expect(tablets.map((p) => p.prices.map((price) => price.offerPrice))).toEqual([[2550], [1530]]);
    for (const page of tablets) {
      expect(page.variants?.map((v) => v.path)).toEqual(tablets.map((p) => p.seo.path));
    }
  });

  it("shows the DRAP alert and no price block for the held cream", () => {
    const cream = productDrafts.find((p) => p.slug.includes("cream"));
    expect(cream?.holdNotice?.text).toContain("12706");
    expect(cream?.prices).toEqual([]);
  });
});
