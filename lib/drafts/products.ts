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
  /** All options of the same product, including this one. Each has its own page. */
  variants?: readonly { path: `/${string}`; label: string }[];
}

export interface ProductDraft extends Details {
  slug: string;
  name: string;
  seo: PageSeo;
  sections: { level: number; heading: string; text: string }[];
}

const tabletStrengths = [
  { path: "/eventone-c-tablets-1000mg", label: "1000mg" },
  { path: "/eventone-c-tablets-500mg", label: "500mg" },
] as const;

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
  "eventone-c-tablets-1000mg": {
    packSize: "10 tablets",
    prices: [{ regularPrice: 3000, offerPrice: 2550 }],
    variants: tabletStrengths,
    blockers: ["Dosage", "Replace photo showing EXP 08/26", "Registration status"],
  },
  "eventone-c-tablets-500mg": {
    prices: [{ regularPrice: 1800, offerPrice: 1530 }],
    variants: tabletStrengths,
    blockers: ["Dosage", "Pack size", "500mg product photo", "Registration status"],
  },
};

/** Page-specific wording for each tablet strength; all other sections are shared. */
const strengths = [
  { mg: "1000mg", price: "Rs. 3,000, with a catalogue offer of Rs. 2,550" },
  { mg: "500mg", price: "Rs. 1,800, with a catalogue offer of Rs. 1,530" },
];

const pages = content.flatMap((product) => {
  if (product.slug !== "eventone-c-tablets") return [product];
  return strengths.map(({ mg, price }) => ({
    ...product,
    slug: `${product.slug}-${mg}`,
    name: `${product.name} ${mg}`,
    title: `Eventone C Tablets ${mg} Price in Pakistan`,
    description: `Check the Eventone C Tablets ${mg} price in Pakistan, ingredients, uses and precautions. View product details.`,
    sections: product.sections.map((section) =>
      section.level === 1
        ? {
            ...section,
            heading: `Eventone C Tablets ${mg} Price in Pakistan`,
            text: `Eventone C Tablets ${mg} are listed at ${price}. Consult a healthcare professional before choosing an oral supplement.`,
          }
        : section,
    ),
  }));
});

export const productDrafts: readonly ProductDraft[] = pages.map(({ slug, name, title, description, sections }) => {
  const extra = details[slug];
  if (!extra) throw new Error(`Missing product details for ${slug}`);
  return {
    ...extra,
    slug,
    name,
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
