import { describe, expect, it } from "vitest";
import { parseEnv, validateSiteConfig } from "@/config/env";
import { siteConfig } from "@/config/site";

const production = { VERCEL_ENV: "production", NEXT_PUBLIC_SITE_URL: "https://eventone.pk" };

describe("site configuration", () => {
  it("is valid", () => expect(validateSiteConfig()).toEqual([]));

  it.each([
    [{ domain: "www.eventone.pk" }, "domain"],
    [{ url: "http://eventone.pk" as `https://${string}` }, "url"],
    [{ currency: "ZZZZ" }, "currency"],
    [{ timezone: "Mars/Base" }, "timezone"],
    [{ ogLocale: "en_US" }, "ogLocale"],
  ])("rejects %o", (override, word) => {
    expect(validateSiteConfig({ ...siteConfig, ...override }).join(" ")).toContain(word);
  });
});

describe("environment", () => {
  it("defaults to a safe development setup", () => {
    const env = parseEnv({ NEXT_PUBLIC_GA4_ID: "" });
    expect(env).toMatchObject({ isProduction: false, hsts: false, analytics: { enabled: false } });
  });

  it("accepts a valid production setup", () => expect(parseEnv(production).isProduction).toBe(true));

  it("requires the site URL in production", () => {
    expect(() => parseEnv({ VERCEL_ENV: "production" })).toThrow(/required/);
  });

  it.each([
    "http://eventone.pk", "https://www.eventone.pk", "http://localhost:3000",
    "https://eventone-abc.vercel.app", "https://eventone.pk/", "eventone.pk",
  ])("rejects site URL %s", (url) => {
    expect(() => parseEnv({ ...production, NEXT_PUBLIC_SITE_URL: url })).toThrow(/exactly/);
  });

  it("lets VERCEL_ENV override DEPLOY_ENV", () => {
    expect(parseEnv({ VERCEL_ENV: "preview", DEPLOY_ENV: "production" }).isProduction).toBe(false);
  });

  it("rejects malformed analytics values", () => {
    expect(() => parseEnv({ NEXT_PUBLIC_GTM_ID: "GTM-');alert(1)//" })).toThrow(/GTM/);
    expect(() => parseEnv({ NEXT_PUBLIC_ANALYTICS_ENABLED: "yes" })).toThrow();
  });
});
