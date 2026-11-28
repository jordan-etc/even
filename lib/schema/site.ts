import { siteConfig } from "../../config/site";
import type { SiteConfig } from "../../types/site";
import { absoluteUrl } from "../utilities/url";
import { compact } from "./compact";
import type { JsonLdNode } from "./types";

export const organizationId = `${siteConfig.url}/#organization`;
export const websiteId = `${siteConfig.url}/#website`;

export function organizationSchema(config: SiteConfig = siteConfig): JsonLdNode {
  const { business, assets } = config;
  const hasContact = Boolean(business.phone || business.email);
  return compact({
    "@type": "Organization",
    "@id": organizationId,
    name: config.name,
    url: config.url,
    legalName: business.legalName,
    logo: assets.logo ? { "@type": "ImageObject", url: absoluteUrl(assets.logo) } : null,
    sameAs: [...business.socialLinks],
    contactPoint: hasContact
      ? compact({
          "@type": "ContactPoint",
          contactType: "customer service",
          telephone: business.phone,
          email: business.email,
          areaServed: config.country.code,
        })
      : null,
    address: business.address ? compact({ "@type": "PostalAddress", ...business.address }) : null,
  });
}

export function websiteSchema(searchUrlTemplate?: string): JsonLdNode {
  return compact({
    "@type": "WebSite",
    "@id": websiteId,
    name: siteConfig.name,
    url: siteConfig.url,
    inLanguage: siteConfig.language,
    publisher: { "@id": organizationId },
    // Pass a template only once a working search feature exists.
    potentialAction: searchUrlTemplate
      ? {
          "@type": "SearchAction",
          target: { "@type": "EntryPoint", urlTemplate: searchUrlTemplate },
          "query-input": "required name=search_term_string",
        }
      : null,
  });
}
