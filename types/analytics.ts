export interface AnalyticsItem {
  item_id: string; item_name: string; price?: number; quantity?: number;
  item_brand?: string; item_category?: string; item_variant?: string; index?: number;
}
export interface ListParams { item_list_id?: string; item_list_name?: string; items: AnalyticsItem[] }
export interface ValueParams { value: number; items: AnalyticsItem[] }
export interface PromotionParams { promotion_id?: string; promotion_name?: string; items?: AnalyticsItem[] }
export interface TransactionParams extends ValueParams {
  transaction_id: string; tax?: number; shipping?: number; coupon?: string;
}

export interface EcommerceEventMap {
  view_item_list: ListParams;
  select_item: ListParams;
  view_item: ValueParams;
  add_to_cart: ValueParams;
  remove_from_cart: ValueParams;
  view_cart: ValueParams;
  begin_checkout: ValueParams & { coupon?: string };
  add_shipping_info: ValueParams & { shipping_tier?: string };
  add_payment_info: ValueParams & { payment_type?: string };
  purchase: TransactionParams;
  search: { search_term: string };
  view_promotion: PromotionParams;
  select_promotion: PromotionParams;
  add_to_wishlist: ValueParams;
  refund: Partial<TransactionParams> & { transaction_id: string };
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}
