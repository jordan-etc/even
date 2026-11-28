/**
 * Unpublished product drafts, never served on production and not in the sitemap.
 * Text in content.json is the owner's content as written, without review sections.
 */
import type { PageSeo } from "../../types/seo";
import content from "./content.json";

export interface Price {
  label?: string;
  regularPrice: number;
  offerPrice: number;
}

interface Details {
  packSize?: string;
  /** Empty for held products: no price block or offer is shown. */
  prices: Price[];
  /** Shown first on the page. Set only while a regulatory hold applies. */
  holdNotice?: { text: string; url: string };
  blockers: string[];
}

export interface ProductDraft extends Details {
  slug: string;
  seo: PageSeo;
  sections: { level: number; heading: string; text: string }[];
}

const details: Record<string, Details> = {
  "even-tone-c-cream-price-in-pakistan": {
    packSize: "30 g",
    prices: [],
    holdNotice: {
      text: "Safety alert: on 14 January 2026 the Drug Regulatory Authority of Pakistan declared a sample of Eventone-C Cream, batch 12706, unregistered and falsified because hydrocortisone was identified. Do not buy, sell or use the affected batch. This product is not available for sale here.",
      url: "https://www.dra.gov.pk/wp-content/uploads/2026/01/128.-Rapid-Alert-Eventone-C.pdf",
    },
    blockers: ["Regulatory hold: docs/regulatory-hold.md", "Confirm pack size"],
  },
  "eventone-4-face-wash": {
    packSize: "100 ml",
    prices: [{ regularPrice: 1850, offerPrice: 1572.5 }],
    blockers: ["Pack still reads fragrance free", "Registration status", "Confirm pack size"],
  },
  "eventone-c-body-milk": {
    packSize: "150 ml",
    prices: [{ regularPrice: 2895, offerPrice: 2460.75 }],
    blockers: ["SPF value and claims evidence", "Registration status", "Confirm pack size"],
  },
  "eventone-c-tablets": {
    prices: [
      { label: "1000mg (carton of 10 tablets)", regularPrice: 3000, offerPrice: 2550 },
      { label: "500mg", regularPrice: 1800, offerPrice: 1530 },
    ],
    blockers: ["Dosage for each strength", "Replace photo showing EXP 08/26", "Registration status", "500mg pack size"],
  },
};

export const productDrafts: readonly ProductDraft[] = content.map(({ slug, title, description, sections }) => {
  const extra = details[slug];
  if (!extra) throw new Error(`Missing product details for ${slug}`);
  return {
    ...extra,
    slug,
    sections,
    seo: {
      path: `/${slug}`,
      type: "product",
      title,
      description,
      noindex: true,
      lengthException: "Owner-supplied metadata used as written.",
    },
  };
});
