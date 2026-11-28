import { siteConfig } from "../../config/site";

const TRACKING = /^(utm_.*|gclid|gbraid|wbraid|dclid|fbclid|msclkid|ttclid|mc_cid|mc_eid|_ga|_gl)$/i;

/** Builds the canonical absolute URL: configured origin, no tracking, hash or trailing slash. */
export function absoluteUrl(path = "/"): string {
  if (!path.startsWith("/") || path.startsWith("//")) {
    throw new Error(`Expected a root-relative path, received "${path}"`);
  }
  const url = new URL(path, siteConfig.url);
  for (const key of [...url.searchParams.keys()]) {
    if (TRACKING.test(key)) url.searchParams.delete(key);
  }
  url.searchParams.sort();
  const pathname = url.pathname.replace(/\/{2,}/g, "/").replace(/\/+$/, "");
  return `${url.origin}${pathname}${url.search}`;
}

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
