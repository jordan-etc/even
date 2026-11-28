import type { Env } from "../../config/env";
import type { ConsentState } from "./consent";

export type AnalyticsIds = Env["analytics"];

export interface TagPlan { gtm?: string; ga4?: string; ads?: string; meta?: string }

/** Decides which tags may load. GTM, when set, owns every other tag to prevent duplicates. */
export function planTags(ids: AnalyticsIds, consent: ConsentState): TagPlan {
  if (!ids.enabled) return {};
  if (ids.gtmId) return consent.analytics || consent.marketing ? { gtm: ids.gtmId } : {};
  return {
    ga4: consent.analytics ? ids.ga4Id : undefined,
    ads: consent.marketing ? ids.googleAdsId : undefined,
    meta: consent.marketing ? ids.metaPixelId : undefined,
  };
}
