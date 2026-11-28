# Architecture

## Modules

| Path | Responsibility |
| --- | --- |
| `app/` | Routes, metadata files, error pages |
| `config/` | Site facts, validated environment, redirects |
| `lib/pages.ts` | Registry of static pages |
| `lib/seo.ts`, `sitemap.ts`, `robots.ts`, `llms.ts` | Discovery and metadata |
| `lib/schema/` | JSON-LD generators, validation, safe serialization |
| `lib/images/` | Image processing (server only, not wired to a route) and alt text |
| `lib/analytics/` | Consent state, tag plan, event helpers |
| `lib/security/`, `validation/`, `utilities/` | Headers, logging, secret patterns, input, URLs, formatting |
| `lib/seo-audit/`, `scripts/` | Audit and secret scan |
| `types/` | Shared contracts |

Files imported by `next.config.ts` use relative imports, not the `@/` alias.

## Data flow
`config/site.ts` → metadata, JSON-LD, sitemap, robots, llms.txt, manifest.
Environment → `config/env.ts` (validated) → headers, layout, analytics.
Page registry → page metadata, sitemap, llms.txt, audit.
Future: database → typed records → page, JSON-LD, sitemap and Merchant feed from the same record.

## Rendering
Server Components by default. All current routes are static. The only client components are error boundaries (required by Next.js) and the analytics loader (rendered only when enabled).

## Errors and status codes
- `app/not-found.tsx` returns 404 for unmatched routes. Once a response has started streaming (for example behind `loading.tsx`), `notFound()` keeps status 200 and adds noindex. Decide existence before anything streams.
- `app/error.tsx` and `global-error.tsx` show no error details, only a reference digest. An error after streaming starts cannot change the status code.

## Future boundaries
Keep payment, shipping, email and data access behind server-only interfaces (add the `server-only` package then). Webhooks live under `/api`, verify signatures, and are idempotent. Add request interception (`proxy.ts`) only when needed, and confirm it does not block crawlers.
