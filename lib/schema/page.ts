import { siteConfig } from "../../config/site";
import { absoluteUrl } from "../utilities/url";
import { compact } from "./compact";
import { organizationId, websiteId } from "./site";
import type { JsonLdNode } from "./types";

export function webPageSchema(
  page: { path: string; title: string; description: string },
  type: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage" = "WebPage",
): JsonLdNode {
  const url = absoluteUrl(page.path);
  return {
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name: page.title,
    description: page.description,
    inLanguage: siteConfig.language,
    isPartOf: { "@id": websiteId },
  };
}

export interface Crumb { name: string; path: string }

/** Shared by structured data and the future breadcrumb UI. Home is added automatically. */
export function buildBreadcrumbs(trail: readonly Crumb[]) {
  return [{ name: "Home", path: "/" }, ...trail].map((crumb, i) => ({
    position: i + 1,
    name: crumb.name,
    url: absoluteUrl(crumb.path),
  }));
}

export function breadcrumbSchema(trail: readonly Crumb[]): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    itemListElement: buildBreadcrumbs(trail).map((c) => ({
      "@type": "ListItem", position: c.position, name: c.name, item: c.url,
    })),
  };
}

export function articleSchema(
  article: {
    path: string; headline: string; description: string; datePublished: string;
    dateModified?: string; authorName: string; authorType: "Person" | "Organization"; images?: string[];
  },
  type: "Article" | "BlogPosting" = "BlogPosting",
): JsonLdNode {
  return compact({
    "@type": type,
    headline: article.headline,
    description: article.description,
    datePublished: article.datePublished,
    dateModified: article.dateModified,
    author: { "@type": article.authorType, name: article.authorName, ...(article.authorType === "Organization" ? { url: siteConfig.url } : {}) },
    publisher: { "@id": organizationId },
    image: article.images?.map((i) => absoluteUrl(i)),
    mainEntityOfPage: absoluteUrl(article.path),
    inLanguage: siteConfig.language,
  });
}

/** Describes visible content only. Google no longer shows FAQ rich results. */
export function faqSchema(items: readonly { question: string; answer: string }[]): JsonLdNode {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question", name: i.question,
      acceptedAnswer: { "@type": "Answer", text: i.answer },
    })),
  };
}

/** Describes visible content only. Google no longer shows HowTo rich results. */
export function howToSchema(name: string, steps: readonly { name: string; text: string }[]): JsonLdNode {
  return {
    "@type": "HowTo",
    name,
    step: steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text })),
  };
}
