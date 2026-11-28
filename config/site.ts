import type { SiteConfig } from "../types/site";

/** Single source of truth for public project information. */
export const siteConfig: SiteConfig = {
  name: "Eventone",
  domain: "eventone.pk",
  url: "https://eventone.pk",
  description: "Eventone is an ecommerce website for customers in Pakistan.",
  language: "en-PK",
  locale: "en-PK",
  ogLocale: "en_PK",
  country: { code: "PK", name: "Pakistan" },
  currency: "PKR",
  timezone: "Asia/Karachi",
  niche: null,
  primaryKeyword: null,
  secondaryKeywords: [],
  targetAudience: null,
  targetCities: [],
  business: {
    legalName: null,
    email: null,
    phone: null,
    whatsapp: null,
    address: null,
    hasPhysicalStore: null,
    socialLinks: [],
  },
  assets: {
    logo: null,
    logoDark: null,
    defaultOgImage: null,
    icons: [],
    themeColor: "#B20107",
  },
};
