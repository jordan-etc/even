# Eventone: project rules

Ecommerce site for Pakistan (https://eventone.pk). Next.js App Router, TypeScript, npm, Vercel.
Current phase: technical prework complete. The owner authorized **unstyled product page drafts** only (`lib/drafts/`, `app/[slug]/`); they return 404 on production. On 2026-11-28 the owner requested a product page design (`app/[slug]/product.module.css`: brand #B20107, Oswald headings, Source Sans 3 body); it awaits approval. The owner also requested a full home page design (`components/HomeSections.tsx` and `HomeProducts.tsx`, hidden on production); it awaits approval. Other design, cart, checkout and publication are not authorized.

Read before relevant work: [PRD.md](PRD.md), [architecture](docs/architecture.md), [SEO](docs/seo-standards.md),
[ecommerce SEO](docs/ecommerce-seo.md), [security](docs/security.md), [performance](docs/performance.md),
[analytics and market](docs/analytics-and-market.md), [launch](docs/launch-checklist.md).
This Next.js version differs from older tutorials: check `node_modules/next/dist/docs/` before using an API.

## Non-negotiable

- The owner owns all design. Implement only what is requested. Never change approved layouts, colors, typography, spacing, icons, animations, responsive behaviour or assets.
- Inspect and reuse existing components. If a technical, accessibility, performance or SEO need conflicts with a design, explain it and propose options; never redesign silently.
- No design work, UI library or ecommerce functionality without explicit authorization.
- Never fabricate products, prices, availability, reviews, ratings, identifiers, business details, policies or legal claims. No demo pages or placeholder content.
- Unknown values stay `null` in `config/site.ts`; never publish "TODO".
- Project facts come from `config/site.ts` and `config/env.ts`. Do not hardcode them. Secrets never use `NEXT_PUBLIC_`; private config goes in a `server-only` module.
- Server Components by default. No `any`, unjustified suppressions, disabled rules or experimental features.
- Never weaken a test or check to make it pass. Report blocked checks as blocked.
- Do not block legitimate AI/search crawlers from public content without authorization.
- Preserve uncommitted work. Never force-push, push, publish or deploy without permission.

## Regulatory hold

Eventone-C Cream is subject to a DRAP alert. Read [docs/regulatory-hold.md](docs/regulatory-hold.md) before any work involving it. Do not publish or sell it until the owner provides the evidence listed there.

## Done means

`npm run check` passes (lint, type-check, tests, build, SEO audit, secret scan). Build and audit must share the same environment variables.

## Checklists

### New page
- [ ] Owner requested it and supplied genuine content
- [ ] Add to `lib/pages.ts` (or a data provider in `getSitemapSources`) with a real `lastModified`
- [ ] `export const metadata = buildMetadata(page)`; unique title (50–60) and description (140–160), or a documented exception
- [ ] One h1, logical headings, semantic HTML, no second `main`
- [ ] Appropriate genuine JSON-LD via `<JsonLd>`; breadcrumbs from `buildBreadcrumbs`
- [ ] Linked from at least one relevant page (the audit does not detect orphans yet)
- [ ] Utility pages: `type: "utility"`, `noindex: true`, listed in `NOINDEX_PATHS`

### New section
- [ ] Follow the supplied design exactly; touch nothing else
- [ ] Correct heading level, keyboard access, visible focus, contrast, reduced motion
- [ ] Images follow "Adding images"; no new client component unless interaction requires it

### New product
- [ ] Genuine `ProductRecord`; real SKU/GTIN/MPN/brand or `identifierExists: false`
- [ ] URL and variant canonical per docs/ecommerce-seo.md; PKR prices
- [ ] Visible content, JSON-LD and feed read the same record
- [ ] Sitemap provider includes it with `updatedAt` and images

### New category
- [ ] Genuine products and unique useful copy (no doorway pages)
- [ ] URL, pagination and filter rules followed; breadcrumbs and internal links added
- [ ] Sitemap provider and `CollectionPage`/`ItemList` data

### New blog post
- [ ] Owner-approved content, real author and dates
- [ ] `type: "blog"`, `BlogPosting` JSON-LD, relevant internal links, sitemap entry

### Updating a design
- [ ] Confirm scope; compare before and after at mobile and desktop widths
- [ ] SEO, accessibility and performance behaviour preserved

### Changing a URL
- [ ] One permanent redirect in `config/redirects.ts`, straight to the final URL; update older rules
- [ ] Update internal links, registry, canonical, sitemap and structured data

### Adding images
- [ ] Owner-provided or licensed; processed with `lib/images/process-image.ts` if uploaded
- [ ] `next/image` with dimensions and `sizes`; LCP image uses `loading="eager"` or `fetchPriority="high"`
- [ ] Accurate alt (`buildAltText`); `alt=""` if decorative; no keyword stuffing

### Adding dependencies
- [ ] Necessary, maintained, compatible; check size and licence
- [ ] `npm install` (keep `package-lock.json`); `npm audit`; ask before adding services or UI libraries

### Adding structured data
- [ ] Describes visible, genuine content; generator in `lib/schema/`
- [ ] Add required fields in `lib/schema/validate.ts` and a test; run the Rich Results Test after deployment

### Git commit
- [ ] Review `git status` and diff; focused change, descriptive message
- [ ] `npm run check` passes; no secrets or `.env` files

### Production deployment (only with permission)
- [ ] Complete docs/launch-checklist.md; record the rollback target
