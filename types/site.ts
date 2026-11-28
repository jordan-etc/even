/** `null` means the owner has not supplied the value. It is never published. */
export type Unset<T = string> = T | null;

export interface PostalAddressConfig {
  streetAddress: string;
  addressLocality: string;
  addressRegion?: string;
  postalCode?: string;
  addressCountry: string;
}

export interface SiteConfig {
  name: string;
  domain: string;
  url: `https://${string}`;
  description: string;
  language: string;
  locale: string;
  ogLocale: string;
  country: { code: string; name: string };
  currency: string;
  timezone: string;
  niche: Unset;
  primaryKeyword: Unset;
  secondaryKeywords: readonly string[];
  targetAudience: Unset;
  targetCities: readonly string[];
  business: {
    legalName: Unset;
    email: Unset;
    phone: Unset;
    whatsapp: Unset;
    address: Unset<PostalAddressConfig>;
    hasPhysicalStore: Unset<boolean>;
    socialLinks: readonly string[];
  };
  assets: {
    logo: Unset;
    logoDark: Unset;
    defaultOgImage: Unset<{ path: string; width: number; height: number; alt: string }>;
    icons: readonly { src: string; sizes: string; type: string }[];
    themeColor: Unset;
  };
}
