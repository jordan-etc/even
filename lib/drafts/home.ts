/**
 * Draft home page copy. Each statement restates owner-supplied facts from content.json,
 * products.ts and delivery.ts. The wording awaits owner approval.
 */
import type { IconName } from "../../components/Icon";
import { deliveryInfo } from "./delivery";
import type { Price } from "./products";

export const FEATURED_SLUG = "eventone-4-face-wash";
export const HERO_SLUGS = { main: "eventone-c-body-milk", side: "eventone-4-face-wash" };

export const heroLead =
  "Eventone 4 Face Wash, Eventone C Body Milk and Eventone C Tablets, with clear prices in Pakistani rupees.";

export const discountPercent = ({ regularPrice, offerPrice }: Price) =>
  Math.round((1 - offerPrice / regularPrice) * 100);

export interface ProductRange {
  type: string;
  name: string;
  slugs: readonly string[];
  /** Named exactly as in the product's Ingredients and Composition section. */
  ingredients: readonly string[];
  note?: string;
}

export const productRanges: readonly ProductRange[] = [
  {
    type: "Face cleanser",
    name: "Eventone 4 Face Wash",
    slugs: ["eventone-4-face-wash"],
    ingredients: ["Licorice extract", "Salicylic acid", "Glycolic acid", "Vitamin C"],
  },
  {
    type: "Body lotion",
    name: "Eventone C Body Milk",
    slugs: ["eventone-c-body-milk"],
    ingredients: ["Glutathione", "Vitamin C", "Kojic acid", "Niacinamide", "Aloe vera"],
  },
  {
    type: "Oral supplement",
    name: "Eventone C Tablets",
    slugs: ["eventone-c-tablets-1000mg", "eventone-c-tablets-500mg"],
    ingredients: ["L-glutathione", "Vitamin C", "Vitamin E", "Alpha lipoic acid", "Milk thistle extract"],
    note: "Consult a healthcare professional before choosing an oral supplement.",
  },
];

/** "Who we are" section: owner-confirmed brand ownership and the products' own descriptions. */
export const about: {
  title: string;
  intro: string;
  photos: { tall: string; top: string; bottom: string };
  features: readonly { icon: IconName; title: string; text: string }[];
} = {
  title: "The brand behind your Eventone routine",
  intro:
    "This store is run by the owner of the Eventone brand. It brings together a face wash, a body lotion and oral supplements, with prices in Pakistani rupees.",
  photos: { tall: "eventone-c-body-milk", top: "eventone-4-face-wash", bottom: "eventone-c-tablets-1000mg" },
  features: [
    {
      icon: "drop",
      title: "Daily face care",
      text: "Eventone 4 Face Wash is a soap-free exfoliating cleanser intended for daily facial cleansing.",
    },
    {
      icon: "leaf",
      title: "Antioxidant tablets",
      text: "Eventone C Tablets contain glutathione and vitamins C and E. Consult a healthcare professional first.",
    },
  ],
};

/** Benefits section. Wording follows the body milk's own Benefits, Use and FAQ sections in content.json. */
export const spotlight: {
  slug: string;
  title: string;
  intro: string;
  benefits: readonly { icon: IconName; title: string; text: string }[];
} = {
  slug: "eventone-c-body-milk",
  title: "Everyday moisture for dry skin",
  intro: "A body lotion intended for dry, dull or uneven-looking skin.",
  benefits: [
    {
      icon: "drop",
      title: "Moisture for dry skin",
      text: "Designed to hydrate dry skin, with glycerin and emollients in a moisturizing base.",
    },
    {
      icon: "feather",
      title: "Non-greasy finish",
      text: "The supplier describes the finish as non-greasy. Let it absorb before dressing.",
    },
    {
      icon: "clock",
      title: "Morning and night",
      text: "Apply after your morning shower and again before bed, as the supplier directs.",
    },
    {
      icon: "leaf",
      title: "Made for the body",
      text: "Marketed for body care. For your face, use a facial moisturizer unless the label says otherwise.",
    },
  ],
};

export const reasons: readonly { icon: IconName; title: string; text: string }[] = [
  { icon: "shield", title: "Official brand store", text: "Sold by the owner of the Eventone brand." },
  { icon: "tag", title: "Clear PKR prices", text: "Offer and regular prices side by side, with your saving shown." },
  { icon: "leaf", title: "Ingredients listed", text: "Each product page covers key ingredients, use and precautions." },
  { icon: "search", title: "Pack check guidance", text: "Know what to check: manufacturer, packaging, batch and expiry." },
];

export const howItWorks = {
  title: "From choosing to checking your pack",
  intro: "Three simple steps, from comparing products to checking what arrives at your door.",
  photos: ["eventone-4-face-wash", "eventone-c-body-milk", "eventone-c-tablets-1000mg"],
};

export const steps = [
  { title: "Choose your product", text: "Compare products, pack sizes and prices in rupees." },
  { title: "Read the details", text: "Check ingredients, directions and precautions on the product page." },
  { title: "Receive and check", text: `${deliveryInfo.times} Check your pack when it arrives.` },
];

/** From the owner's "How to Check Authenticity" product sections. */
export const authenticityChecks = ["Manufacturer details", "Intact packaging", "Batch number", "Expiry date"];

export const faqs = [
  { question: "Is this the official Eventone store?", answer: "Yes. This store is run by the owner of the Eventone brand." },
  { question: "How long does delivery take?", answer: deliveryInfo.times },
  { question: "Is shipping free?", answer: deliveryInfo.freeShipping },
  { question: "Can I return or exchange a product?", answer: deliveryInfo.returns },
  {
    question: "How do I check that my pack is genuine?",
    answer: "Check the manufacturer details, intact packaging, batch number and expiry date before use.",
  },
  { question: "Can I order online now?", answer: "Online ordering is not yet available." },
];
