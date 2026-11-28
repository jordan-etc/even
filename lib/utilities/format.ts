import { siteConfig } from "../../config/site";

export function formatCurrency(amount: number): string {
  if (!Number.isFinite(amount)) throw new Error("Amount must be a finite number");
  const digits = Number.isInteger(amount) ? 0 : 2; // Show paisa exactly; never round a price.
  return new Intl.NumberFormat(siteConfig.locale, {
    style: "currency", currency: siteConfig.currency, minimumFractionDigits: digits, maximumFractionDigits: digits,
  }).format(amount);
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat(siteConfig.locale, { dateStyle: "long", timeZone: siteConfig.timezone }).format(date);
}
