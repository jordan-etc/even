import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site";
import * as commerce from "@/lib/schema/commerce";
import * as page from "@/lib/schema/page";
import { serializeJsonLd } from "@/lib/schema/serialize";
import { organizationSchema, websiteSchema } from "@/lib/schema/site";
import { validateJsonLd } from "@/lib/schema/validate";
import type { ProductRecord } from "@/types/ecommerce";

// Test-only fixture, never published.
const product: ProductRecord = {
  id: "fixture", sku: "FIXTURE", identifierExists: false, title: "Fixture", description: "Fixture",
  path: "/fixture", image: "/fixture.webp", price: { amount: 10, currency: "PKR" },
  availability: "out_of_stock", condition: "new", itemGroupId: "g", updatedAt: "2026-01-01",
  shipping: [{ country: "PK", price: { amount: 1, currency: "PKR" }, transitDays: { min: 1, max: 2 } }],
  returnPolicy: { country: "PK", category: "finite_window", days: 1, url: "/fixture-returns" },
};

describe("site and page schema", () => {
  it("omits unconfigured business information", () => {
    expect(Object.keys(organizationSchema()).sort()).toEqual(["@id", "@type", "name", "url"]);
    expect(websiteSchema()).not.toHaveProperty("potentialAction");
    expect(commerce.localBusinessSchema()).toBeNull();
  });
  it("includes configured contact and store details", () => {
    const config = {
      ...siteConfig,
      business: {
        ...siteConfig.business, email: "fixture@example.com", hasPhysicalStore: true,
        address: { streetAddress: "Fixture", addressLocality: "Fixture", addressCountry: "PK" },
      },
    };
    expect(organizationSchema(config)).toHaveProperty("contactPoint");
    expect(validateJsonLd(commerce.localBusinessSchema("Store", config))).toEqual([]);
  });
  it("produces valid nodes", () => {
    const nodes = [
      organizationSchema(), websiteSchema("https://eventone.pk/search?q={search_term_string}"),
      page.webPageSchema({ path: "/", title: "T", description: "D" }, "AboutPage"),
      page.breadcrumbSchema([{ name: "Fixture", path: "/fixture" }]),
      page.articleSchema({ path: "/f", headline: "H", description: "D", datePublished: "2026-01-01", authorName: "A", authorType: "Person" }),
      page.faqSchema([{ question: "Q", answer: "A" }]),
      page.howToSchema("N", [{ name: "S", text: "T" }]),
    ];
    expect(validateJsonLd(nodes)).toEqual([]);
  });
});

describe("commerce schema", () => {
  it("produces valid nodes that match the source data", () => {
    const nodes = [
      commerce.productSchema(product),
      commerce.productGroupSchema({ id: "g", name: "G", path: "/g", variesBy: ["color"] }, [product]),
      commerce.aggregateOfferSchema([product.price]),
      commerce.itemListSchema([{ name: "F", path: "/f" }]),
      commerce.reviewSchema({ author: "A", rating: 5, body: "B", date: "2026-01-01" }),
      commerce.aggregateRatingSchema([4, 5]),
    ];
    expect(validateJsonLd(nodes)).toEqual([]);
    expect(commerce.offerSchema(product)).toMatchObject({ price: 10, availability: "https://schema.org/OutOfStock" });
    expect(commerce.productSchema(product)).not.toHaveProperty("gtin");
  });
  it("rejects wrong currency, mismatched variants and fabricated-looking input", () => {
    expect(() => commerce.offerSchema({ ...product, price: { amount: 1, currency: "USD" } })).toThrow(/PKR/);
    expect(() => commerce.productGroupSchema({ id: "x", name: "X", path: "/x", variesBy: [] }, [product])).toThrow();
    expect(() => commerce.aggregateRatingSchema([])).toThrow();
  });
});

describe("validation and serialization", () => {
  it("reports unsupported types, missing fields and placeholders", () => {
    expect(validateJsonLd({ "@type": "Nope" })).toHaveLength(1);
    expect(validateJsonLd({ "@type": "Organization", name: "TODO" })).toHaveLength(2);
  });
  it("cannot break out of a script element", () => {
    const separator = String.fromCharCode(0x2028);
    const text = `</script><script>alert(1)</script>&${separator}`;
    const output = serializeJsonLd([{ name: text }]);
    expect(output).not.toMatch(/[<>&]/);
    expect(output).not.toContain(separator);
    expect(JSON.parse(output)["@graph"][0].name).toBe(text);
  });
});
