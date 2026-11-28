import { z } from "zod";
import { siteConfig } from "./site";

const flag = z.enum(["true", "false"]).default("false").transform((v) => v === "true");
const optional = (pattern: RegExp, hint: string) => z.string().regex(pattern, hint).optional();
const deployment = z.enum(["production", "preview", "development"]).optional();

const schema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().optional(),
  VERCEL_ENV: deployment,
  DEPLOY_ENV: deployment,
  ENABLE_HSTS: flag,
  NEXT_PUBLIC_ANALYTICS_ENABLED: flag,
  NEXT_PUBLIC_VERCEL_INSIGHTS_ENABLED: flag,
  NEXT_PUBLIC_GTM_ID: optional(/^GTM-[A-Z0-9]+$/, "expected GTM-XXXXXXX"),
  NEXT_PUBLIC_GA4_ID: optional(/^G-[A-Z0-9]+$/, "expected G-XXXXXXXXXX"),
  NEXT_PUBLIC_GOOGLE_ADS_ID: optional(/^AW-\d+$/, "expected AW-123456789"),
  NEXT_PUBLIC_META_PIXEL_ID: optional(/^\d+$/, "expected digits only"),
  NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: optional(/^[\w-]+$/, "expected the token only"),
  NEXT_PUBLIC_BING_SITE_VERIFICATION: optional(/^[\w-]+$/, "expected the token only"),
});

/** Validates the static site configuration (domain, HTTPS, currency, locale, timezone). */
export function validateSiteConfig(config = siteConfig): string[] {
  const errors: string[] = [];
  if (!/^(?!www\.)([a-z0-9-]+\.)+[a-z]{2,}$/.test(config.domain)) {
    errors.push(`domain "${config.domain}" must be a lowercase non-www hostname`);
  }
  if (config.url !== `https://${config.domain}`) {
    errors.push(`url must be exactly https://${config.domain}`);
  }
  if (!Intl.supportedValuesOf("currency").includes(config.currency)) {
    errors.push(`unknown currency code "${config.currency}"`);
  }
  if (Intl.DateTimeFormat.supportedLocalesOf(config.locale).length === 0) {
    errors.push(`unsupported locale "${config.locale}"`);
  }
  if (config.ogLocale !== config.locale.replace("-", "_")) {
    errors.push("ogLocale must match locale");
  }
  try {
    new Intl.DateTimeFormat("en", { timeZone: config.timezone });
  } catch {
    errors.push(`unknown timezone "${config.timezone}"`);
  }
  return errors;
}

export function parseEnv(source: Record<string, string | undefined>) {
  // Blank entries (as in .env.example) count as unset.
  const cleaned = Object.fromEntries(Object.entries(source).filter(([, v]) => v !== ""));
  const result = schema.safeParse(cleaned);
  const errors = validateSiteConfig();
  if (!result.success) {
    errors.push(...result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`));
    throw new Error(`Invalid environment:\n- ${errors.join("\n- ")}`);
  }
  const data = result.data;
  const deployEnv = data.VERCEL_ENV ?? data.DEPLOY_ENV ?? "development";
  const isProduction = deployEnv === "production";

  if (isProduction && !data.NEXT_PUBLIC_SITE_URL) {
    errors.push("NEXT_PUBLIC_SITE_URL is required on production deployments");
  }
  // Exact match rejects HTTP, localhost, preview domains, www, paths and trailing slashes.
  if (data.NEXT_PUBLIC_SITE_URL && data.NEXT_PUBLIC_SITE_URL !== siteConfig.url) {
    errors.push(`NEXT_PUBLIC_SITE_URL must be exactly ${siteConfig.url}`);
  }
  if (errors.length > 0) throw new Error(`Invalid environment:\n- ${errors.join("\n- ")}`);

  return {
    siteUrl: siteConfig.url,
    deployEnv,
    isProduction,
    hsts: isProduction && data.ENABLE_HSTS,
    analytics: {
      enabled: data.NEXT_PUBLIC_ANALYTICS_ENABLED,
      gtmId: data.NEXT_PUBLIC_GTM_ID,
      ga4Id: data.NEXT_PUBLIC_GA4_ID,
      googleAdsId: data.NEXT_PUBLIC_GOOGLE_ADS_ID,
      metaPixelId: data.NEXT_PUBLIC_META_PIXEL_ID,
    },
    vercelInsights: data.NEXT_PUBLIC_VERCEL_INSIGHTS_ENABLED,
    verification: {
      google: data.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
      bing: data.NEXT_PUBLIC_BING_SITE_VERIFICATION,
    },
  };
}

export type Env = ReturnType<typeof parseEnv>;

/** Server-side use only. Client components receive values as props. */
export const env: Env = parseEnv(process.env);
