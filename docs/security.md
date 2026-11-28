# Security

## Current controls
- Strict TypeScript; validated environment; build fails on invalid values.
- Headers: CSP, `nosniff`, `X-Frame-Options: DENY`, `frame-ancestors 'none'`, Referrer-Policy, Permissions-Policy; `X-Powered-By` removed.
- HSTS only in production with `ENABLE_HSTS=true`; one year, no `includeSubDomains` or preload until every subdomain is confirmed HTTPS.
- Escaped JSON-LD, input helpers, redacting logger, safe error pages, secret scan, `npm audit`, read-only CI token.
- Image processing validates type, signature, size and pixels, and strips metadata.

## CSP strategy
Static pages use `'unsafe-inline'` for scripts and styles because Next.js emits inline bootstrap code. This **limits XSS protection**. Before adding accounts or payments choose: per-request nonces via `proxy.ts` (forces dynamic rendering on those routes), or hash/SRI support once stable. Analytics hosts are allowed only when configured; custom GTM tags may need more hosts. Test any change in a browser.

## Secrets
No secrets exist today. Store future secrets in Vercel environment variables, never with `NEXT_PUBLIC_`, never in Git; import them only from `server-only` modules; use least privilege and rotate after any exposure. The pattern scan is basic: also enable GitHub secret scanning and push protection. Pin CI actions to commit SHAs if policy requires.

## Threats
Currently small: static public site (dependency compromise, misconfiguration, domain or hosting account takeover). Enable two-factor authentication on registrar, Vercel and GitHub.

## Obligations for the ecommerce build
| Area | Requirement |
| --- | --- |
| XSS | Escape output; sanitize any HTML; tighten CSP |
| CSRF | SameSite cookies, origin checks or tokens on state changes |
| SSRF | Allow-list outbound hosts; never fetch user URLs freely |
| SQL injection | Parameterized queries or a safe query builder |
| Authentication | Proven library or provider; strong hashing; MFA for admins |
| Authorization | Server-side checks on every request; roles; object ownership |
| Sessions and cookies | `HttpOnly`, `Secure`, `SameSite`; rotation and expiry |
| Abuse | Rate limits on login, search, forms, checkout, coupons; bot controls that spare crawlers |
| Payments | Verify webhook signatures; idempotency keys; confirm status with the provider |
| Pricing | Recalculate prices, discounts, shipping, tax and stock server-side |
| Inventory | Transactions or atomic reservations against races |
| Uploads | Use `processImage`; authorize; store outside the app |
| Data | Minimize, encrypt, define retention; never cache private responses publicly |
| Operations | Admin audit log, monitoring, tested backups, recovery plan |
| Cards | Never store raw card data; use hosted or tokenized fields and confirm PCI DSS duties with the provider |

Validate every input on the server (`zod`).
