import { afterEach, describe, expect, it, vi } from "vitest";
import { parseEnv } from "@/config/env";
import { DENIED, setConsent, toConsentMode } from "@/lib/analytics/consent";
import { purchase, search, viewItem } from "@/lib/analytics/events";
import { planTags } from "@/lib/analytics/plan";

const ids = { enabled: true, gtmId: undefined, ga4Id: "G-FIXTURE", googleAdsId: "AW-1", metaPixelId: "1" };

function fakeBrowser() {
  const store = new Map<string, string>();
  const window = {
    dataLayer: [] as unknown[],
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    },
  };
  vi.stubGlobal("window", window);
  vi.stubGlobal("document", { querySelector: () => null });
  return window;
}

afterEach(() => {
  vi.unstubAllGlobals();
  setConsent(DENIED);
});

describe("tag planning", () => {
  it("loads nothing by default", () => {
    expect(Object.values(planTags(parseEnv({}).analytics, { analytics: true, marketing: true })).filter(Boolean)).toEqual([]);
    expect(Object.values(planTags(ids, DENIED)).filter(Boolean)).toEqual([]);
  });
  it("respects consent categories", () => {
    expect(planTags(ids, { analytics: true, marketing: false })).toEqual({ ga4: "G-FIXTURE", ads: undefined, meta: undefined });
  });
  it("never double-loads GA4 alongside GTM", () => {
    expect(planTags({ ...ids, gtmId: "GTM-X" }, { analytics: true, marketing: true })).toEqual({ gtm: "GTM-X" });
  });
  it("maps consent mode", () => {
    expect(toConsentMode(DENIED).ad_user_data).toBe("denied");
  });
});

describe("ecommerce events", () => {
  const params = { transaction_id: "fixture-1", value: 1, items: [] };

  it("sends nothing without consent", () => {
    const window = fakeBrowser();
    expect(viewItem({ value: 1, items: [] })).toBe(false);
    expect(window.dataLayer).toEqual([]);
  });
  it("adds the configured currency", () => {
    const window = fakeBrowser();
    setConsent({ analytics: true, marketing: false });
    viewItem({ value: 1, items: [] });
    search({ search_term: "fixture" });
    expect(window.dataLayer).toContainEqual({ event: "view_item", ecommerce: { currency: "PKR", value: 1, items: [] } });
    expect(window.dataLayer).toContainEqual({ event: "search", ecommerce: { search_term: "fixture" } });
  });
  it("deduplicates purchases by transaction ID", () => {
    fakeBrowser();
    setConsent({ analytics: true, marketing: false });
    expect(purchase(params)).toBe(true);
    expect(purchase(params)).toBe(false);
  });
});
