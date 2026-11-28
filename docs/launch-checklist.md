# Production launch checklist

Nothing below has been performed or verified. Items marked **(shop)** need future functionality.

## Configuration
- [ ] Real homepage content replaces the placeholder
- [ ] Owner values in `config/site.ts`; icons and social image added
- [ ] `NEXT_PUBLIC_SITE_URL` and other production variables set; no `DEPLOY_ENV` override on Vercel
- [ ] `npm run check` and CI pass in production mode

## Domain and security
- [ ] DNS records and SSL certificate valid
- [ ] HTTP → HTTPS and www → apex redirect once, without chains
- [ ] Security headers confirmed on production; then consider `ENABLE_HSTS=true` and rebuild
- [ ] Previews protected; production has no `noindex` header on public pages
- [ ] Firewall and bot protection do not block search or AI crawlers
- [ ] Two-factor authentication on all accounts

## Search
- [ ] `/robots.txt`, `/sitemap.xml`, `/llms.txt` correct in production
- [ ] Search Console and Bing verified; sitemap submitted
- [ ] Rich Results Test and URL Inspection checked
- [ ] Broken link check
- [ ] Merchant Center ready **(shop)**

## Quality
- [ ] Mobile and browser testing
- [ ] WCAG 2.2 AA review with keyboard and screen reader
- [ ] Lighthouse results reviewed; field data monitored after launch
- [ ] Analytics and consent verified with debug tools
- [ ] Error monitoring and uptime alerts chosen and configured
- [ ] Backup strategy (content now; database **(shop)**) and rollback rehearsed

## Commerce **(shop)**
- [ ] Payment, webhook and refund tests in provider sandbox, then a controlled live order
- [ ] Shipping rates and courier booking tested
- [ ] Order, cancellation and return flows tested
- [ ] Legal policies published
