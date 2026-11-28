/** Unwired generators. Call only with genuine data that is also visible on the page. */
import { siteConfig } from "../../config/site";
import type { Availability, Condition, Money, ProductRecord, ReturnPolicy, ShippingInfo } from "../../types/ecommerce";
import type { SiteConfig } from "../../types/site";
import { absoluteUrl } from "../utilities/url";
import { compact } from "./compact";
import { organizationSchema } from "./site";
import type { JsonLdNode } from "./types";

const AVAILABILITY: Record<Availability, string> = {
  in_stock: "InStock", out_of_stock: "OutOfStock", preorder: "PreOrder", backorder: "BackOrder",
};
const CONDITION: Record<Condition, string> = {
  new: "NewCondition", refurbished: "RefurbishedCondition", used: "UsedCondition",
};

function price(money: Money): number {
  if (money.currency !== siteConfig.currency) throw new Error(`Currency must be ${siteConfig.currency}`);
  if (!Number.isFinite(money.amount) || money.amount < 0) throw new Error("Invalid price");
  return money.amount;
}

const days = (range?: { min: number; max: number }) =>
  range ? { "@type": "QuantitativeValue", minValue: range.min, maxValue: range.max, unitCode: "DAY" } : null;

export function shippingSchema(info: ShippingInfo): JsonLdNode {
  return compact({
    "@type": "OfferShippingDetails",
    shippingRate: { "@type": "MonetaryAmount", value: price(info.price), currency: info.price.currency },
    shippingDestination: compact({ "@type": "DefinedRegion", addressCountry: info.country, addressRegion: info.region }),
    deliveryTime:
      info.handlingDays || info.transitDays
        ? compact({ "@type": "ShippingDeliveryTime", handlingTime: days(info.handlingDays), transitTime: days(info.transitDays) })
        : null,
  });
}

export function returnPolicySchema(policy: ReturnPolicy): JsonLdNode {
  const category = {
    finite_window: "MerchantReturnFiniteReturnWindow",
    unlimited_window: "MerchantReturnUnlimitedWindow",
    not_permitted: "MerchantReturnNotPermitted",
  }[policy.category];
  if (policy.category === "finite_window" && !policy.days) throw new Error("Return window days required");
  return compact({
    "@type": "MerchantReturnPolicy",
    applicableCountry: policy.country,
    returnPolicyCategory: `https://schema.org/${category}`,
    merchantReturnDays: policy.days,
    returnFees: policy.fees
      ? `https://schema.org/${policy.fees === "free" ? "FreeReturn" : "ReturnFeesCustomerResponsibility"}`
      : null,
    merchantReturnLink: absoluteUrl(policy.url),
  });
}

export function offerSchema(product: ProductRecord): JsonLdNode {
  return compact({
    "@type": "Offer",
    url: absoluteUrl(product.path),
    price: price(product.salePrice ?? product.price),
    priceCurrency: siteConfig.currency,
    availability: `https://schema.org/${AVAILABILITY[product.availability]}`,
    availabilityStarts: product.availabilityDate,
    itemCondition: `https://schema.org/${CONDITION[product.condition]}`,
    shippingDetails: product.shipping?.map(shippingSchema),
    hasMerchantReturnPolicy: product.returnPolicy ? returnPolicySchema(product.returnPolicy) : null,
  });
}

export function aggregateOfferSchema(offers: readonly Money[]): JsonLdNode {
  if (offers.length === 0) throw new Error("At least one offer is required");
  const amounts = offers.map(price);
  return {
    "@type": "AggregateOffer", priceCurrency: siteConfig.currency, offerCount: offers.length,
    lowPrice: Math.min(...amounts), highPrice: Math.max(...amounts),
  };
}

export function productSchema(product: ProductRecord): JsonLdNode {
  return compact({
    "@type": "Product",
    name: product.title,
    description: product.description,
    sku: product.sku,
    gtin: product.gtin,
    mpn: product.mpn,
    brand: product.brand ? { "@type": "Brand", name: product.brand } : null,
    image: [product.image, ...(product.additionalImages ?? [])].map((i) => absoluteUrl(i)),
    color: product.attributes?.color,
    size: product.attributes?.size,
    material: product.attributes?.material,
    offers: offerSchema(product),
  });
}

export function productGroupSchema(
  group: { id: string; name: string; path: string; variesBy: string[] },
  variants: readonly ProductRecord[],
): JsonLdNode {
  if (variants.some((v) => v.itemGroupId !== group.id)) throw new Error("Variant item group mismatch");
  return {
    "@type": "ProductGroup",
    productGroupID: group.id,
    name: group.name,
    url: absoluteUrl(group.path),
    variesBy: group.variesBy,
    hasVariant: variants.map(productSchema),
  };
}

export function itemListSchema(items: readonly { name: string; path: string }[]): JsonLdNode {
  return {
    "@type": "ItemList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem", position: i + 1, name: item.name, url: absoluteUrl(item.path),
    })),
  };
}

/** Genuine, policy-compliant customer reviews only. */
export function reviewSchema(review: { author: string; rating: number; body: string; date: string }): JsonLdNode {
  if (review.rating < 1 || review.rating > 5) throw new Error("Rating must be between 1 and 5");
  return {
    "@type": "Review",
    author: { "@type": "Person", name: review.author },
    reviewBody: review.body,
    datePublished: review.date,
    reviewRating: { "@type": "Rating", ratingValue: review.rating, bestRating: 5, worstRating: 1 },
  };
}

export function aggregateRatingSchema(ratings: readonly number[]): JsonLdNode {
  if (ratings.length === 0 || ratings.some((r) => r < 1 || r > 5)) throw new Error("Genuine ratings required");
  const mean = ratings.reduce((a, b) => a + b, 0) / ratings.length;
  return {
    "@type": "AggregateRating", ratingValue: Math.round(mean * 10) / 10,
    reviewCount: ratings.length, bestRating: 5, worstRating: 1,
  };
}

/** Returns null unless a genuine physical store and address are configured. */
export function localBusinessSchema(
  type: "LocalBusiness" | "Store" = "Store",
  config: SiteConfig = siteConfig,
): JsonLdNode | null {
  if (!config.business.hasPhysicalStore || !config.business.address) return null;
  return {
    ...organizationSchema(config),
    ...compact({ telephone: config.business.phone }),
    "@type": type,
    "@id": `${config.url}/#store`,
  };
}
