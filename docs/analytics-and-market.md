# Analytics, consent and market readiness

## Tags
- Off by default. They need `NEXT_PUBLIC_ANALYTICS_ENABLED=true`, an ID and consent.
- With a GTM ID, only GTM loads; manage GA4, Ads and Meta inside it with consent settings on each tag. GTM loads if analytics **or** marketing is granted.
- Without GTM: GA4 needs analytics consent; Ads and Meta need marketing consent.
- Consent Mode v2 is used in basic mode: nothing loads before consent.

## Consent
Default is denied. The owner designs the banner; it calls `setConsent({ analytics, marketing })` from `lib/analytics/consent.ts`, stores the choice, restores it on load and offers withdrawal. Withdrawal updates Google and Meta consent but does not unload scripts or delete cookies.

Vercel insights are controlled only by their environment flag; decide whether they also require consent.

## Events
Helpers in `lib/analytics/events.ts` cover the GA4 ecommerce events, add PKR and require analytics consent. None are called. `purchase` is deduplicated per browser by transaction ID; also deduplicate server-side. Send no names, emails, phones, addresses or free text containing them (including search terms). Meta events and server-side conversions are not implemented. Test with debug tools, never fake production purchases.

## Pakistan readiness (future)
| Topic | Plan |
| --- | --- |
| Currency and dates | `formatCurrency`, `formatDate` |
| Addresses | Province or territory, city, area, street, landmark; postal code optional until the courier requires it |
| Phones | Validate Pakistani formats, store E.164 (`+92…`) |
| Delivery | Zones, charges and times from the owner |
| Payments | Local methods and cash on delivery if offered |
| Couriers | Adapter per chosen provider |
| Tax | Owner's adviser confirms registration, rates and invoicing |
| Orders | Confirmation by email, SMS or WhatsApp with consent |
| Legal | Confirm current consumer protection, ecommerce, privacy, return and refund obligations with a qualified adviser |

No legal requirement, rate or policy is assumed here. Single market and language: no multilingual features.
