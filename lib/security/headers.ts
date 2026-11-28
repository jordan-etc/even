import type { Env } from "../../config/env";

/** Paths that must never be indexed, whatever robots.txt says. */
export const NOINDEX_PATHS = [
  "admin", "api", "cart", "checkout", "account", "login", "register", "thank-you", "search",
] as const;

export function buildCsp(env: Env, isDev = false): string {
  const script = ["'self'", "'unsafe-inline'"];
  const connect = ["'self'"];
  const img = ["'self'", "data:", "blob:"];
  const frame = ["'self'"];
  const { analytics } = env;
  if (isDev) {
    script.push("'unsafe-eval'");
    connect.push("ws:");
  }
  if (analytics.enabled && (analytics.gtmId || analytics.ga4Id || analytics.googleAdsId)) {
    const google = ["https://*.googletagmanager.com", "https://*.google-analytics.com", "https://*.analytics.google.com"];
    if (analytics.googleAdsId || analytics.gtmId) {
      google.push("https://*.g.doubleclick.net", "https://*.google.com", "https://*.googleadservices.com");
      frame.push("https://*.googletagmanager.com", "https://td.doubleclick.net");
    }
    script.push(...google);
    connect.push(...google);
    img.push(...google);
  }
  if (analytics.enabled && analytics.metaPixelId) {
    script.push("https://connect.facebook.net");
    connect.push("https://www.facebook.com", "https://connect.facebook.net");
    img.push("https://www.facebook.com");
  }
  const directives = [
    "default-src 'self'",
    `script-src ${script.join(" ")}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src ${img.join(" ")}`,
    "font-src 'self'",
    `connect-src ${connect.join(" ")}`,
    `frame-src ${frame.join(" ")}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];
  if (env.hsts) directives.push("upgrade-insecure-requests");
  return directives.join("; ");
}

export function buildHeaderRules(env: Env, isDev = false) {
  const headers = [
    { key: "Content-Security-Policy", value: buildCsp(env, isDev) },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  ];
  // No includeSubDomains or preload until the whole domain has been audited.
  if (env.hsts) headers.push({ key: "Strict-Transport-Security", value: "max-age=31536000" });
  if (!env.isProduction) headers.push({ key: "X-Robots-Tag", value: "noindex, nofollow" });

  const noindex = [{ key: "X-Robots-Tag", value: "noindex" }];
  return [
    { source: "/:path*", headers },
    ...(env.isProduction
      ? NOINDEX_PATHS.map((segment) => ({ source: `/${segment}/:path*`, headers: noindex }))
      : []),
  ];
}
