# Technical SEO standards

## Metadata
- Every page uses `buildMetadata()`. Missing, duplicate or "TODO" values fail.
- Editorial targets (not Google rules): title 50–60, description 140–160 characters. Severity is set in `editorialPolicy`; exceptions need a written `lengthException`. Never pad text.
- `metadataBase`, language `en-PK`, Open Graph locale `en_PK`, viewport and verification tags are set site-wide.

## Canonicals
- `https://eventone.pk`, non-www, no trailing slash; tracking parameters and fragments removed.
- Indexable and paginated pages are self-referencing. Sorted or filtered duplicates set `canonicalPath`. A filtered page is indexable only with owner approval and unique content.
- Pass only meaningful query parameters to `path`. `?page=1` should use the unparameterised URL.

## Social images and icons (owner assets)
- Social image: 1200×630 in `public/`, set `assets.defaultOgImage`. Cards become `summary_large_image` automatically.
- Add `app/favicon.ico`, `app/icon.svg`, `app/apple-icon.png` (180px); put 192px and 512px PNGs in `public/` and list them in `assets.icons`; set `themeColor`.

## Indexing
- Indexable: public commercial and informational pages.
- Noindex: cart, checkout, account, admin, login, register, thank-you, search. Production also sends `X-Robots-Tag` for these prefixes, including their root paths.
- Non-production: `X-Robots-Tag: noindex, nofollow` everywhere, plus Vercel Deployment Protection.

## Sitemap
- `app/sitemap.ts` → `getSitemapSources()`. Indexable, canonical, 200 URLs only, with real `lastModified` dates; never the build time.
- Internal conventions: home 1.0; categories and landing pages 0.9; others 0.8; weekly. Not ranking factors.
- Product images go in `images`.
- Limit: 50,000 URLs and 50 MB per file. The build fails past the URL limit. To scale, add segment sitemaps (`app/product/sitemap.ts` with `generateSitemaps`), list each in robots.txt or an index route, and extend the audit to read them. Do not publish empty sitemaps.

## Robots and AI crawlers
- One group for `*` and every named crawler: allow `/`; disallow `/admin`, `/api/`, `/account`, `/cart`, `/checkout`. Prefix rules also match longer names such as `/cartoons`; avoid such public URLs.
- Form submission endpoints belong under `/api/`. Query parameters are not blocked; use canonicals or noindex.
- Disallowed URLs can still be indexed from links and their noindex is not read. If one appears in search, temporarily allow crawling. robots.txt is not security.

Crawler tokens, checked against vendor documentation on 2026-11-28:

| Token | Purpose / note |
| --- | --- |
| GPTBot | OpenAI training |
| OAI-SearchBot | ChatGPT search |
| ChatGPT-User | User-initiated; robots rules may not apply |
| ClaudeBot, Claude-User, Claude-SearchBot | Anthropic training, user requests, search |
| PerplexityBot | Perplexity search |
| Perplexity-User | User-initiated; generally ignores robots.txt |
| Google-Extended | Control token for Gemini use; not a crawler; no effect on Search |
| Applebot / Applebot-Extended | Apple search / training control token |
| CCBot | Common Crawl dataset |
| Amazonbot | Amazon, may train models |
| meta-externalagent | Meta training and indexing |
| DuckAssistBot | DuckDuckGo AI answers |
| anthropic-ai, Bingbot, Bytespider | Listed as requested; **not verified** against vendor pages |

All are currently allowed on public content, including training crawlers.

## llms.txt
Generated from configuration and the page registry. Optional; no ranking effect is claimed.

## Structured data
- Use `<JsonLd>`; unset values are omitted. Content must be visible and genuine.
- `SearchAction` only with a working search (it does not create a Google sitelinks search box).
- Google no longer shows FAQ or HowTo rich results; use those types only to describe real content.
- Reviews and ratings only from genuine data within search engine policies. `LocalBusiness`/`Store` only with a physical store.
- Local validation is structural. Confirm eligibility with the Rich Results Test; rich results are never guaranteed.

## Headings, links, URLs
One h1, no skipped or empty headings, descriptive link text, real 404s, no redirect chains. Lowercase URLs; paths are case-sensitive and are not auto-redirected.

## Audit coverage
`npm run seo:audit` crawls registry, sitemap and linked pages. Not covered: orphan pages, external links, CSS background images, rendering by client JavaScript, rich-result eligibility, live DNS.
