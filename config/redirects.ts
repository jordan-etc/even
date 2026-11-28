import { siteConfig } from "./site";

export interface RedirectRule {
  source: string;
  destination: string;
  permanent: boolean;
}

/**
 * Path redirects (changed slugs, replaced products). Point directly at the final URL.
 * Example: { source: "/old-path", destination: "/new-path", permanent: true }
 */
export const pathRedirects: readonly RedirectRule[] = [];

/** The only hostname redirect. HTTP to HTTPS is handled by the hosting platform. */
export const hostRedirects = [
  {
    source: "/:path*",
    has: [{ type: "host" as const, value: `www.${siteConfig.domain}` }],
    destination: `${siteConfig.url}/:path*`,
    permanent: true,
  },
];

export function validateRedirects(rules: readonly RedirectRule[]): string[] {
  const errors: string[] = [];
  const sources = new Set<string>();
  for (const { source, destination } of rules) {
    if (!source.startsWith("/")) errors.push(`source must start with "/": ${source}`);
    if (sources.has(source)) errors.push(`duplicate source: ${source}`);
    sources.add(source);
    if (!/^(\/(?!\/)|https:\/\/)/.test(destination)) {
      errors.push(`destination must be a path or HTTPS URL: ${destination}`);
    }
    if (source === destination) errors.push(`self redirect: ${source}`);
  }
  for (const { source, destination } of rules) {
    const path = destination.replace(siteConfig.url, "").split(/[?#]/)[0] ?? "";
    if (path !== source && sources.has(path)) errors.push(`chain or loop: ${source} -> ${destination}`);
  }
  return errors;
}
