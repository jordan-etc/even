# Eventone

Technical foundation for the eventone.pk ecommerce website. It contains no design and no shop features:
the homepage is an unstyled technical placeholder.

## Installation

Requires Node.js 22.19 or later (`.nvmrc` selects 24) and npm.

```sh
npm ci
cp .env.example .env.local   # PowerShell: Copy-Item .env.example .env.local
npm run dev                  # http://localhost:3000
```

## Environment variables

Validated at startup by `config/env.ts`; invalid values stop the build.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Must equal `https://eventone.pk`. Required in production. |
| `DEPLOY_ENV` | `production`, `preview` or `development` outside Vercel. `VERCEL_ENV` wins. |
| `ENABLE_HSTS` | `true` only after HTTPS is confirmed. Production only. |
| `NEXT_PUBLIC_ANALYTICS_ENABLED` | Master switch for tags. |
| `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_GOOGLE_ADS_ID`, `NEXT_PUBLIC_META_PIXEL_ID` | Tag IDs, loaded only with consent. |
| `NEXT_PUBLIC_VERCEL_INSIGHTS_ENABLED` | Vercel Web Analytics and Speed Insights. |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_BING_SITE_VERIFICATION` | Verification tokens. |

All values are applied **at build time** (pages and headers are static): rebuild after changing them.
Non-production builds send `X-Robots-Tag: noindex, nofollow`.

## Commands

| Command | Action |
| --- | --- |
| `npm run dev` / `build` / `start` | Develop, build, serve |
| `npm run lint` / `type-check` | ESLint, TypeScript |
| `npm test` / `test:unit` / `test:integration` | Vitest |
| `npm run seo:audit` | Audit the built site (build first) |
| `npm run secrets:scan` | Scan for committed secrets (needs Git) |
| `npm run security:audit` | Dependency vulnerability check |
| `npm run check` | Everything except the dependency audit |

## Testing

Unit tests are in `tests/unit`, route and configuration tests in `tests/integration`. Fixtures stay in tests and are never published.
Not yet testable: shop pages, feeds, payments, live DNS and production headers, field performance.

## SEO audit

The audit starts the production build locally and checks the rendered output. Run it with the same environment as the build.
Production mode:

```sh
DEPLOY_ENV=production NEXT_PUBLIC_SITE_URL=https://eventone.pk npm run build
DEPLOY_ENV=production NEXT_PUBLIC_SITE_URL=https://eventone.pk npm run seo:audit
```

PowerShell: set `$env:DEPLOY_ENV` and `$env:NEXT_PUBLIC_SITE_URL` first. Errors exit non-zero; warnings,
deferred checks and owner input do not.

## Continuous integration

`.github/workflows/ci.yml` runs all checks plus Lighthouse CI on pull requests and pushes to `main`.
It activates once the repository is on GitHub.

## Deployment (needs owner authorization)

1. Import the repository into Vercel (framework preset: Next.js; no `vercel.json` is needed).
2. Set `NEXT_PUBLIC_SITE_URL` for Production. Leave `DEPLOY_ENV` unset: Vercel provides `VERCEL_ENV`.
3. Add both `eventone.pk` (primary) and `www.eventone.pk` to the project, **without** a dashboard redirect: the app redirects www.
4. Enable Deployment Protection for previews. Check Firewall and bot settings do not challenge crawlers.
5. Work through [docs/launch-checklist.md](docs/launch-checklist.md).

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `Invalid environment` | Correct the listed variables. |
| Audit: "No production build found" | `npm run build`. |
| Audit: indexing errors | Build and audit environments differ. |
| Third-party script blocked | Add its host in `lib/security/headers.ts` and test it. |
| `allow-scripts` warning for esbuild | Review with `npm approve-scripts --allow-scripts-pending`. |
| `next typegen` edits `tsconfig.json` | Expected; keep the change. |

## Rollback

In Vercel, use **Instant Rollback** to the last good production deployment, then fix forward with `git revert`
(no history rewriting). Environment variable changes need a new build. There is no database to restore yet.
