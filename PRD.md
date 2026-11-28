# Eventone: product requirements

Status: technical prework. Sections marked **Proposed** are recommendations that need owner approval. Nothing here is implemented unless listed under Technical architecture.

## Overview
Eventone (https://eventone.pk) is an ecommerce website for Pakistan, in English (`en-PK`), priced in PKR, timezone Asia/Karachi.

## Business objectives
Not supplied. Needed: goals, success measures, launch date, budget constraints.

## Target customers and market
Market: Pakistan. Audience and priority cities: not supplied.

## Product types, catalog, categories, variants, attributes
Primary brand color supplied by the owner: `#B20107`.

One product photo supplied (`assets/source/eventone-c-cream.png`). The packaging reads: "Eventone-C, L-Glutathione + Vitamin C Cream", "To treat skin darkness", "Intensive skin fairness", "Brightens dull skin", "Even out skin tone", "Antioxidant protection", "For men & women". These are pack statements, not verified claims. Price, size, ingredients, SKU, GTIN, brand ownership and stock are not supplied. Niche is awaiting owner confirmation.

**Proposed** model: category tree of at most two levels; each product has one primary category and optional secondary ones; variants share a product group and differ by attributes such as color, size or material (`types/ecommerce.ts`).

## Roles (Proposed)
- Guest: browse, search, buy without an account, track an order with order number plus verified contact.
- Customer: addresses, order history, returns.
- Administrator: catalog, inventory, orders, refunds; role-based permissions and audit log.

## Future user flows (Proposed)
1. **Discovery:** home or search engine → category → product.
2. **Search and filtering:** search by name or SKU; filter by attributes, price, availability; sort.
3. **Cart and checkout:** select variant → cart → contact and address → shipping → payment → server-verified confirmation.
4. **Order tracking:** confirmation message → status page (confirmed, packed, shipped, delivered, cancelled).
5. **Returns and refunds:** request within policy → approval → return → inspection → refund. Policy not supplied.

## Page inventory and URL architecture (Proposed except the homepage)

| Page | URL | Indexing |
| --- | --- | --- |
| Home (placeholder exists) | `/` | index |
| Category | `/category/{category}` | index |
| Subcategory | `/category/{category}/{subcategory}` | index |
| Product | `/product/{slug}` | index |
| Blog, post | `/blog`, `/blog/{slug}` | index |
| About, contact | `/about`, `/contact` | index |
| Policies | `/shipping-policy`, `/return-policy`, `/privacy-policy`, `/terms` | index |
| Search | `/search?q=` | noindex |
| Cart, checkout, thank-you | `/cart`, `/checkout`, `/thank-you` | noindex |
| Account, login, register, admin | `/account`, `/login`, `/register`, `/admin` | noindex |

Rules: lowercase hyphenated slugs, no trailing slash, product URL independent of category.

## Database architecture and data model (Proposed, deferred)
Managed PostgreSQL with migrations, chosen at build time. Entities: Product, Variant, Category, ProductCategory, Media, InventoryItem, Customer, Address, Cart, Order, OrderItem (price snapshot), Payment, Shipment, Return, Refund, Coupon, AdminUser, AuditLog, Redirect. Money stored as integer minor units with currency; timestamps in UTC.

## Integration plans (Deferred; providers not chosen)
- **Payment:** hosted or tokenized provider available in Pakistan, plus cash on delivery if the owner offers it; signed webhooks, idempotency, reconciliation.
- **Shipping:** courier adapter for rates, booking and tracking; zones from owner rules.
- **Tax:** configurable server-side rules confirmed by the owner's tax adviser; no rates are assumed.
- **Email/SMS:** transactional provider; SPF, DKIM and DMARC on the domain; order, shipping and refund messages.
- **Analytics:** GTM or GA4 with consent; see docs/analytics-and-market.md.
- **CMS:** decide whether blog and marketing content is file-based or managed.

## Technical, SEO, security, performance, accessibility
See docs/architecture.md, docs/seo-standards.md, docs/security.md and docs/performance.md. Accessibility target: WCAG 2.2 AA.

## Non-goals of this phase
Design, UI components, product or category pages, cart, checkout, payments, accounts, admin, database, search, reviews, inventory, email, shipping, discounts, deployment.

## Technical decisions

| Decision | Reason |
| --- | --- |
| npm | No existing repository; ships with Node. |
| TypeScript 6.0, ESLint 9 | The Next.js lint plugins did not yet support TypeScript 7; ESLint 9 avoids plugin conflicts. Revisit later. ESLint 9 is end-of-life. |
| Static CSP with `'unsafe-inline'` | Keeps pages static; nonces force dynamic rendering. Review before payments. |
| Single sitemap with a hard limit | One URL today; split before 50,000. |
| One robots group for all crawlers | Private restrictions cannot be bypassed by a bot-specific group. |
| `/search`, `/thank-you`, `/login`, `/register` crawlable | Crawlers must read their noindex. |
| No `server-only` module yet | There is no private configuration to protect. |
| Placeholder homepage is indexable | Required by the indexing policy; do not launch before real content exists. |
| Length shortfall allowed on the homepage | Niche unknown; no padding. |
| No bundle analyzer script | The built-in analyzer is labelled experimental. |

## Open questions
Business goals; niche and keywords; audience and cities; legal business details; physical store; catalog size; variants; payment methods; couriers and zones; tax status; return policy; CMS; consent approach; whether AI training crawlers should stay allowed.

## Known limitations
No brand assets, social image or icons. No route-level orphan-page detection. External services unverified. Analytics tags untested against live accounts. Meta Pixel receives only the initial page view.

## Development phases
1. Technical prework (current). 2. Design and content pages, section by section. 3. Catalog and database. 4. Cart, checkout, payments, shipping, email. 5. Accounts and admin. 6. Launch hardening. 7. Merchant Center and marketing.

## Launch checklist
See docs/launch-checklist.md.
