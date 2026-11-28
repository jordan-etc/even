/** Contracts only. No shop functionality is implemented. */
export type Availability = "in_stock" | "out_of_stock" | "preorder" | "backorder";
export type Condition = "new" | "refurbished" | "used";

export interface Money { amount: number; currency: string }

export interface VariantAttributes {
  color?: string; size?: string; material?: string; pattern?: string;
  gender?: "male" | "female" | "unisex";
  ageGroup?: "newborn" | "infant" | "toddler" | "kids" | "adult";
}

export interface ShippingInfo {
  country: string; region?: string; service?: string; price: Money;
  handlingDays?: { min: number; max: number };
  transitDays?: { min: number; max: number };
}

export interface ReturnPolicy {
  country: string;
  category: "finite_window" | "unlimited_window" | "not_permitted";
  days?: number;
  fees?: "free" | "customer_pays";
  url: string;
}

/** Shared source for visible content, structured data and the future Merchant Center feed. */
export interface ProductRecord {
  id: string;
  sku: string;
  gtin?: string;
  mpn?: string;
  brand?: string;
  /** False only when the product genuinely has no GTIN/MPN/brand. */
  identifierExists: boolean;
  title: string;
  description: string;
  /** Root-relative paths. */
  path: string;
  image: string;
  additionalImages?: string[];
  price: Money;
  salePrice?: Money;
  availability: Availability;
  /** Required by Merchant Center for preorder and backorder. */
  availabilityDate?: string;
  condition: Condition;
  googleProductCategory?: string;
  productType?: string;
  attributes?: VariantAttributes;
  itemGroupId?: string;
  shipping?: ShippingInfo[];
  returnPolicy?: ReturnPolicy;
  updatedAt: string;
}
