# Performance

## Targets (75th percentile of real mobile visits)
LCP < 2.5 s, INP < 200 ms, CLS < 0.1. Only field data proves these; none exists yet.

## Budgets (project conventions per page)
- First-party JavaScript added by features: ≤ 70 KB compressed above the framework baseline.
- LCP image ≤ 200 KB; total initial transfer ≤ 1 MB.
- Third-party scripts only when approved, consented and loaded after interactive.

## Rendering and caching
| Content | Strategy |
| --- | --- |
| Informational pages | Static |
| Categories, products, blog | Incremental static regeneration; on-demand `revalidatePath`/`revalidateTag` from authenticated webhooks |
| Price and stock | Short revalidation; always re-check server-side at checkout |
| Search and filters | Dynamic |
| Cart, checkout, account | Dynamic, `private, no-store`; never in a shared cache |

Vercel's CDN serves static output; hashed assets are immutable. Verify cache headers in production.

## Practices
Server Components; client components only for interaction; `next/image` with dimensions and `sizes`; AVIF/WebP; eager or high fetch priority only for the real LCP image; no excess preloading; `next/font` with `display: "swap"` once fonts are approved; avoid duplicate fetches and large dependencies.

## Measurement
- Lighthouse CI (`lighthouserc.json`) in CI: lab data, home page only; add URLs as pages appear. Total blocking time stands in for INP. Not yet run.
- Vercel Web Analytics and Speed Insights: set the flag after privacy review and enable them in the dashboard.
- Bundle review: check browser network panel; `npx next experimental-analyze` is available but experimental, so ask first.
- Search Console Core Web Vitals after launch.
