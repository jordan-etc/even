/** Defined but deliberately not called until real shop functionality exists. */
import { siteConfig } from "../../config/site";
import type { EcommerceEventMap as Events } from "../../types/analytics";
import { getConsent } from "./consent";

const STORAGE_KEY = "analytics:transactions";

/** Browser-side guard against repeat purchase events (reloads, back navigation). */
function alreadySent(id: string): boolean {
  try {
    const sent = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]") as string[];
    if (sent.includes(id)) return true;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...sent.slice(-49), id]));
  } catch {
    // Storage unavailable: GA4 still deduplicates on transaction_id.
  }
  return false;
}

export function track<Name extends keyof Events>(name: Name, params: Events[Name]): boolean {
  if (typeof window === "undefined" || !getConsent().analytics || !window.dataLayer) return false;
  if (name === "purchase") {
    const id = (params as Events["purchase"]).transaction_id;
    if (!id || alreadySent(id)) return false;
  }
  const payload = name === "search" ? params : { currency: siteConfig.currency, ...params };
  // With GTM the event goes to the dataLayer; with direct GA4 it goes to gtag.
  if (window.gtag && !document.querySelector("script[data-gtm]")) window.gtag("event", name, payload);
  else {
    window.dataLayer.push({ ecommerce: null });
    window.dataLayer.push({ event: name, ecommerce: payload });
  }
  return true;
}

const helper =
  <Name extends keyof Events>(name: Name) =>
  (params: Events[Name]) =>
    track(name, params);

export const viewItemList = helper("view_item_list");
export const selectItem = helper("select_item");
export const viewItem = helper("view_item");
export const addToCart = helper("add_to_cart");
export const removeFromCart = helper("remove_from_cart");
export const viewCart = helper("view_cart");
export const beginCheckout = helper("begin_checkout");
export const addShippingInfo = helper("add_shipping_info");
export const addPaymentInfo = helper("add_payment_info");
export const purchase = helper("purchase");
export const search = helper("search");
export const viewPromotion = helper("view_promotion");
export const selectPromotion = helper("select_promotion");
export const addToWishlist = helper("add_to_wishlist");
export const refund = helper("refund");
