const REQUIRED: Record<string, readonly string[]> = {
  Organization: ["name", "url"], WebSite: ["name", "url"], ContactPoint: ["contactType"],
  ImageObject: ["url"], PostalAddress: ["addressCountry"], SearchAction: ["target"], EntryPoint: ["urlTemplate"],
  WebPage: ["name", "url"], AboutPage: ["name", "url"], ContactPage: ["name", "url"], CollectionPage: ["name", "url"],
  BreadcrumbList: ["itemListElement"], ListItem: ["position", "name"], ItemList: ["itemListElement"],
  Article: ["headline", "datePublished", "author"], BlogPosting: ["headline", "datePublished", "author"],
  Person: ["name"], Brand: ["name"],
  FAQPage: ["mainEntity"], Question: ["name", "acceptedAnswer"], Answer: ["text"],
  HowTo: ["name", "step"], HowToStep: ["text"],
  Product: ["name", "image", "offers"], ProductGroup: ["productGroupID", "name", "hasVariant"],
  Offer: ["price", "priceCurrency", "availability"], AggregateOffer: ["lowPrice", "priceCurrency"],
  OfferShippingDetails: ["shippingRate", "shippingDestination"], MonetaryAmount: ["value", "currency"],
  DefinedRegion: ["addressCountry"], ShippingDeliveryTime: [], QuantitativeValue: ["minValue", "maxValue"],
  MerchantReturnPolicy: ["applicableCountry", "returnPolicyCategory"],
  Review: ["author", "reviewRating"], Rating: ["ratingValue"], AggregateRating: ["ratingValue", "reviewCount"],
  LocalBusiness: ["name", "address"], Store: ["name", "address"],
};

/** Structural checks only; confirm rich-result eligibility with Google's Rich Results Test. */
export function validateJsonLd(value: unknown, path = "$"): string[] {
  if (typeof value === "string") {
    return /\bTODO\b|localhost|127\.0\.0\.1|\.vercel\.app/.test(value) ? [`${path}: disallowed value "${value}"`] : [];
  }
  if (Array.isArray(value)) return value.flatMap((v, i) => validateJsonLd(v, `${path}[${i}]`));
  if (!value || typeof value !== "object") return [];
  const node = value as Record<string, unknown>;
  const errors: string[] = [];
  const type = node["@type"];
  if (typeof type === "string") {
    const required = REQUIRED[type];
    if (!required) errors.push(`${path}: unsupported type "${type}"`);
    else {
      for (const key of required) {
        if (node[key] === undefined || node[key] === "") errors.push(`${path}: ${type} is missing "${key}"`);
      }
    }
  } else if (!("@id" in node) && !("@graph" in node)) {
    errors.push(`${path}: object has no @type`);
  }
  return [...errors, ...Object.entries(node).flatMap(([k, v]) => validateJsonLd(v, `${path}.${k}`))];
}
