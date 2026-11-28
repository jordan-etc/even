/**
 * Unpublished product drafts. Not served on production and not in the sitemap.
 * Rewritten from owner-supplied content; reviews excluded. Eventone-C Cream is
 * omitted because of docs/regulatory-hold.md.
 */
import type { PageSeo } from "../../types/seo";

export interface Section {
  level: 2 | 3;
  heading: string;
  text?: string;
}

export interface ProductDraft {
  slug: string;
  seo: PageSeo;
  heading: string;
  regularPrice: number;
  offerPrice: number;
  /** Which variant the prices apply to, when there is more than one. */
  priceNote?: string;
  intro: string;
  sections: Section[];
  /** Owner checks still outstanding before publication. */
  blockers: string[];
  /** Prices of other variants. */
  otherPrices?: { label: string; regularPrice: number; offerPrice: number }[];
}

type Input = Omit<ProductDraft, "seo"> & { title: string; description: string };

const draft = ({ title, description, ...product }: Input): ProductDraft => ({
  ...product,
  seo: {
    path: `/${product.slug}`,
    type: "product",
    title,
    description,
    noindex: true,
  },
});

const results =
  "Individual responses depend on your skin, routine and tolerance. We do not promise a fixed timeline or a guaranteed outcome, and using more will not speed up results.";
const authenticity =
  "Check the manufacturer details, intact packaging, batch number and expiry date. Buy from a seller you trust.";

export const productDrafts: readonly ProductDraft[] = [
  draft({
    slug: "eventone-4-face-wash",
    title: "Eventone 4 Face Wash Price in Pakistan | Eventone PK",
    description:
      "See the Eventone 4 Face Wash price in Pakistan, key ingredients, how to use it morning and evening, and the precautions to read before you start.",
    heading: "Eventone 4 Face Wash Price in Pakistan",
    regularPrice: 1850,
    offerPrice: 1572.5,
    intro:
      "Eventone 4 Face Wash is a soap-free exfoliating cleanser for daily facial cleansing and uneven-looking skin.",
    sections: [
      { level: 2, heading: "Product overview", text: "The cleanser combines everyday cleansing with exfoliating ingredients. It is rinsed off after use." },
      { level: 2, heading: "Benefits and uses", text: "It helps remove daily buildup while exfoliating and hydrating, and is intended to improve the appearance of blemishes and brown spots. It does not replace a prescribed acne or pigmentation treatment." },
      { level: 2, heading: "Key ingredients", text: "Licorice extract, salicylic acid, glycolic acid and vitamin C. The formula also contains perfume. Check the pack for the complete ingredient list." },
      { level: 2, heading: "How to use", text: "Massage gently onto damp skin for one to two minutes, rinse with warm water and pat dry. Use morning and evening, less often if irritation occurs." },
      { level: 2, heading: "Side effects and precautions", text: "Salicylic and glycolic acids may cause dryness, stinging or irritation. Avoid the eye area and broken skin, use daytime sun protection, and stop if irritation persists." },
      { level: 2, heading: "Results", text: results },
      { level: 2, heading: "How to check authenticity", text: authenticity },
      { level: 2, heading: "Frequently asked questions" },
      { level: 3, heading: "Is it suitable for my skin type?", text: "The exfoliating acids may irritate sensitive or very dry skin. Patch test first." },
      { level: 3, heading: "Can it help with acne or pimples?", text: "It is not established as an acne treatment. See a dermatologist about persistent pimples." },
      { level: 3, heading: "Does it help with dark spots?", text: "It is intended for the appearance of uneven pigmentation but cannot guarantee that dark spots will fade. Sun protection remains important." },
    ],
    blockers: ["Confirm fragrance claim and full ingredient list against the pack", "Registration status", "Product image, pack size, SKU", "Live price and stock"],
  }),
  draft({
    slug: "eventone-c-body-milk",
    title: "Eventone C Body Milk Price in Pakistan | Eventone PK",
    description:
      "See the Eventone C Body Milk price in Pakistan, key ingredients, how to apply this body moisturizer each day, and precautions to read before use.",
    heading: "Eventone C Body Milk Price in Pakistan",
    regularPrice: 2895,
    offerPrice: 2460.75,
    intro: "Eventone C Body Milk is a moisturizing body lotion for dry, dull or uneven-looking skin.",
    sections: [
      { level: 2, heading: "Product overview", text: "A lotion-style body moisturizer with cosmetic brightening care." },
      { level: 2, heading: "Benefits and uses", text: "It is designed to hydrate dry skin, with a non-greasy finish, and to improve the appearance of dullness and uneven tone. It is not intended to change your natural skin colour." },
      { level: 2, heading: "Key ingredients", text: "Glutathione, vitamin C and kojic acid, in a base that includes glycerin, aloe vera, niacinamide and vitamin E. The formula contains fragrance. Check the pack for the complete ingredient list." },
      { level: 2, heading: "How to use", text: "Apply evenly after your morning shower and again before bed, and let it absorb before dressing." },
      { level: 2, heading: "Side effects and precautions", text: "Patch test before applying to large areas. Fragrance and kojic acid may not suit everyone. Avoid broken skin and stop if irritation develops." },
      { level: 2, heading: "Results", text: results },
      { level: 2, heading: "How to check authenticity", text: authenticity },
      { level: 2, heading: "Frequently asked questions" },
      { level: 3, heading: "Is body milk the same as body lotion?", text: "Yes. Body milk is the product name and body lotion describes its type." },
      { level: 3, heading: "Can I use it on my face?", text: "It is made for the body. Choose a facial moisturizer for your face." },
      { level: 3, heading: "Should I still use sunscreen?", text: "Yes. Use an appropriate broad-spectrum sunscreen on exposed skin." },
    ],
    blockers: ["SPF 45 evidence (claim omitted)", "Ingredient list check", "Registration status", "Product image, pack size, SKU", "Live price and stock"],
  }),
  draft({
    slug: "eventone-c-tablets",
    title: "Eventone C Tablets Price in Pakistan | Eventone PK",
    description:
      "See the Eventone C Tablets price in Pakistan for the 1000mg option, the listed ingredients, and important safety advice to read before taking it.",
    heading: "Eventone C Tablets Price in Pakistan",
    regularPrice: 3000,
    offerPrice: 2550,
    priceNote: "1000mg option",
    otherPrices: [{ label: "500mg option", regularPrice: 1800, offerPrice: 1530 }],
    intro:
      "Eventone C Tablets are an oral supplement containing L-glutathione and vitamins C and E. Ask a healthcare professional before taking them.",
    sections: [
      { level: 2, heading: "Product overview", text: "An oral supplement, separate from the Eventone skincare products applied to the skin." },
      { level: 2, heading: "Strength options", text: "The tablets are offered in 500mg and 1000mg options. Check the label for the amount of each ingredient. A higher strength is not necessarily more suitable." },
      { level: 2, heading: "Uses", text: "Intended as antioxidant support. Skin whitening, pigmentation treatment, immune benefits and liver detoxification are not established. It does not replace medical treatment or a balanced diet." },
      { level: 2, heading: "Ingredients", text: "L-glutathione, vitamin C, vitamin E, alpha lipoic acid and milk thistle extract. Check the supplement facts on the pack." },
      { level: 2, heading: "Dosage and instructions", text: "Ask a doctor or pharmacist whether this supplement is appropriate and what dose to take. Do not combine strengths or exceed the advised amount." },
      { level: 2, heading: "Side effects and precautions", text: "Supplements can cause unwanted effects or interact with medicines. Get medical advice first if you have a health condition, take medication, are pregnant or are breastfeeding. Stop and seek advice if symptoms appear." },
      { level: 2, heading: "Results", text: results },
      { level: 2, heading: "How to check authenticity", text: authenticity },
      { level: 2, heading: "Frequently asked questions" },
      { level: 3, heading: "Can the tablets help with acne scars?", text: "They are not established as a treatment for acne scars. A dermatologist can advise on options." },
    ],
    blockers: ["Dosage for each strength", "Photo shows an expired batch (EXP 08/26): confirm current stock and replace photo", "Per-tablet amounts", "Registration status and permitted claims", "Product image, pack size, SKU", "Live price and stock"],
  }),
];
