import { siteConfig } from "../../config/site";

export function formatCurrency(amount: number): string {
  if (!Number.isFinite(amount)) throw new Error("Amount must be a finite number");
  return new Intl.NumberFormat(siteConfig.locale, { style: "currency", currency: siteConfig.currency }).format(amount);
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat(siteConfig.locale, { dateStyle: "long", timeZone: siteConfig.timezone }).format(date);
}
