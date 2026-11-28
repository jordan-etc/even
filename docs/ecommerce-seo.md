# Ecommerce SEO and Merchant Center (future build)

## Structure
- Products `/product/{slug}`; categories `/category/{category}/{subcategory}`. One URL per resource.
- **Variants:** one product page with a parameter per variant (`/product/{slug}?variant={id}`), canonical to the parent unless a variant has its own demand and unique content, in which case it self-canonicalizes. Group them with `ProductGroup` and a shared `item_group_id`. Decide before launch and keep it consistent.
- **Filters and sorting:** parameters; canonical to the unfiltered page; do not link endless combinations. Approved filter landing pages get a clean URL, unique content and a sitemap entry.
- **Pagination:** `?page=n`, self-canonical, real `<a href>` links, 404 beyond the last page. Do not canonicalize to page 1.
- Do not combine robots.txt blocking with canonical or noindex on the same URL.

## Discovery and linking
Home → categories → subcategories → products. Breadcrumbs use `buildBreadcrumbs`. Link related categories, products and articles both ways. Every indexable URL needs an internal link; compare the sitemap with crawled links to find orphans. No doorway or mass-generated pages.

## Status codes

| Situation | Response |
| --- | --- |
| Available or temporarily out of stock | 200; show real availability; keep indexed |
| Seasonal | 200 all year, stating availability |
| Permanently discontinued, still useful | 200 marked discontinued with alternatives |
| Replaced by an equivalent | 308/301 to the replacement |
| Removed, no equivalent | 404, or 410 if deliberately gone |
| Changed slug | 308/301 old → new |
| Deleted category | Redirect to a close equivalent, else 404/410 |
| Duplicate view | 200 with canonical |
| Utility page | 200 with noindex |

Never redirect all removed products to the homepage; never return 200 for a missing page. Next.js `permanent: true` sends 308. A 410 needs a route handler or proxy logic. Store slug history so redirects point straight to the final URL.

## International readiness
Single market now: no hreflang. If more locales launch, use separate locale paths, reciprocal hreflang with `x-default`, per-locale canonicals, currency and sitemaps.

## Merchant Center

`ProductRecord` in `types/ecommerce.ts` is the contract.

| Feed attribute | Field |
| --- | --- |
| id | `id` (stable); `sku` internal |
| gtin, mpn, brand, identifier_exists | `gtin`, `mpn`, `brand`, `identifierExists` |
| title, description, link | `title`, `description`, absolute `path` |
| image_link, additional_image_link | `image`, `additionalImages` |
| price, sale_price | `price`, `salePrice` (PKR) |
| availability, availability_date, condition | same names |
| google_product_category, product_type | same names |
| color, size, material, pattern, gender, age_group | `attributes` |
| item_group_id | `itemGroupId` |
| shipping, return policy | `shipping`, `returnPolicy` |

Steps, none performed yet:
1. Confirm which Merchant Center programs and requirements currently apply to Pakistan and PKR.
2. Create the account; verify and claim `eventone.pk`.
3. Publish contact, shipping, return, privacy and terms pages.
4. Configure shipping and return policies.
5. Generate the feed from live records (file URL or API); never invent identifiers.
6. Check diagnostics and fix disapprovals.
7. Sync price and availability promptly; feed, JSON-LD and visible page must match.
