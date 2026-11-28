# Product data review

Source: `assets/source/eventone_products.csv`, supplied by the owner and dated 2026-11-28. It cites pharmahealth.com.pk. Nothing in it is published or independently verified.

| Product | Regular PKR | Sale PKR (15% off) |
| --- | --- | --- |
| Eventone C Cream | 2450 | 2082.50 |
| Eventone 4 Face Wash | 1850 | 1572.50 |
| Eventone C Body Milk | 2895 | 2460.75 |
| Eventone C Tablets 1000mg | 3000 | 2550 |
| Eventone C Tablets 500mg (inferred, unconfirmed) | 1800 | 1530 |

## Resolve before publishing
- [x] Ownership: the owner confirmed on 2026-11-28 that they are the brand owner
- [ ] Confirm whether "Pharma Health" is the owner's company (legal business name) and whether pharmahealth.com.pk stays live alongside eventone.pk
- [ ] Ratings and review counts were collected on another site: do not display them or add rating markup unless the underlying genuine reviews can be shown on eventone.pk and policy permits
- [ ] Current prices, sale period and whether paisa amounts are rounded
- [ ] Real stock for this store
- [ ] Tablets: 500mg price; dosage text says 500 mg twice daily although a 1000mg variant exists
- [ ] Face wash: "fragrance-free" claim conflicts with "Perfume" in ingredients
- [ ] Ingredient lists against packaging ("Sodium Lauryl oat Amino Acids", "Tocopheryi Acetate"; body milk "Dipalmitate" may be an incomplete name, and Kojic Acid is a listed key ingredient)
- [ ] Cream directions name "Dermotene Face Wash": confirm
- [ ] Evidence and registration for SPF 45, pigmentation, skin-tone, immune, aging and liver claims; ad and Merchant Center policy for them
- [ ] Safety warnings from packaging for all products (face wash and body milk have none)
- [ ] SKU, GTIN, pack sizes, original images
- [ ] Shipping fee below PKR 2500, whether exactly 2500 qualifies, and regions not listed
- [ ] Return policy ("no refunds") checked by an adviser

## Notes
- At the listed sale prices only the 1000mg tablets exceed the free-shipping threshold.
- Rewrite descriptions in original wording to avoid duplicating the source site.
- Suggested keywords are candidates only; search demand has not been checked.

## Product drafts and photos (2026-11-28)
Drafts: `/eventone-4-face-wash`, `/eventone-c-body-milk`, `/eventone-c-tablets`. Reviews are excluded; the cream is excluded (regulatory hold). Photos were downloaded from the product pages on pharmahealth.com.pk and re-encoded into `assets/products/`.

- [ ] Tablets pack in the photo reads batch PH0726, MFG 08/24, **EXP 08/26 (past)**: check stock and replace the photo
- [ ] Face wash pack says "Fragrance free" but the ingredient list includes perfume
- [ ] Packs make claims the drafts do not repeat: SPF 45, lightening of scars, freckles and intimate areas, "whitening", "World's Best" glutathione
- [x] Tablets 500mg price: PKR 1800 regular, 1530 sale, as listed on pharmahealth.com.pk on 2026-11-28
- [ ] The tablets page lists 13-digit variant SKUs (1000mg 7443258438882, 500mg 7443258438820): confirm whether they are registered GTINs