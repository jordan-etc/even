export interface ConsentState { analytics: boolean; marketing: boolean }

export const DENIED: ConsentState = Object.freeze({ analytics: false, marketing: false });

let state: ConsentState = DENIED;
const listeners = new Set<() => void>();

export const getConsent = (): ConsentState => state;

export function subscribeConsent(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** Google Consent Mode v2 parameters for a consent state. */
export function toConsentMode(consent: ConsentState) {
  const value = (granted: boolean) => (granted ? "granted" : "denied") as "granted" | "denied";
  return {
    analytics_storage: value(consent.analytics),
    ad_storage: value(consent.marketing),
    ad_user_data: value(consent.marketing),
    ad_personalization: value(consent.marketing),
  };
}

/** The owner's consent interface calls this. Persisting the choice is also its job. */
export function setConsent(next: ConsentState): void {
  state = Object.freeze({ ...next });
  if (typeof window !== "undefined") {
    window.gtag?.("consent", "update", toConsentMode(state));
    // Meta Pixel has its own switch; already loaded tags are not removed from the page.
    window.fbq?.("consent", state.marketing ? "grant" : "revoke");
  }
  listeners.forEach((listener) => listener());
}
