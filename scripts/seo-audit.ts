/**
 * Audits the real output of a production build. Run `npm run build` first, with the
 * same environment variables used here.
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { request } from "node:http";
import { createServer } from "node:net";
import { XMLParser, XMLValidator } from "fast-xml-parser";
import { parseEnv } from "../config/env";
import { pathRedirects } from "../config/redirects";
import { siteConfig } from "../config/site";
import { staticPages } from "../lib/pages";
import { AI_AND_SEARCH_CRAWLERS, DISALLOWED_PATHS } from "../lib/robots";
import { auditPage, findDuplicates, type Finding, type PageFacts } from "../lib/seo-audit/page";
import { SITEMAP_URL_LIMIT } from "../lib/sitemap";

interface Response { status: number; headers: Record<string, string>; body: string; bytes: number }

const env = parseEnv(process.env);
const findings: Finding[] = [];
const checked = new Set<string>();
const report = (level: Finding["level"], check: string, path: string, message: string) =>
  findings.push({ level, check, path, message });
const expect = (condition: boolean, check: string, path: string, message: string) => {
  checked.add(check);
  if (!condition) report("error", check, path, message);
};

const freePort = () =>
  new Promise<number>((resolve, reject) => {
    const server = createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      server.close(() => (address && typeof address === "object" ? resolve(address.port) : reject(new Error("no port"))));
    });
  });

let port = 0;
function get(path: string, host?: string): Promise<Response> {
  return new Promise((resolve, reject) => {
    const req = request(
      { hostname: "127.0.0.1", port, path, headers: host ? { host } : {}, timeout: 15_000 },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (chunk: Buffer) => chunks.push(chunk));
        res.on("end", () => {
          const data = Buffer.concat(chunks);
          const headers = Object.fromEntries(Object.entries(res.headers).map(([k, v]) => [k, String(v)]));
          resolve({ status: res.statusCode ?? 0, headers, body: data.toString("utf8"), bytes: data.length });
        });
      },
    );
    req.on("timeout", () => req.destroy(new Error(`Timeout requesting ${path}`)));
    req.on("error", reject);
    req.end();
  });
}

/** Returns the root-relative path for same-site URLs, otherwise null. */
function internalPath(href: string, base = "/"): string | null {
  if (!href || href.startsWith("#") || /^(mailto|tel|data):/i.test(href)) return null;
  const url = new URL(href, new URL(base, siteConfig.url));
  return url.hostname.replace(/^www\./, "") === siteConfig.domain ? `${url.pathname}${url.search}` : null;
}

async function auditSitemap(): Promise<string[]> {
  const res = await get("/sitemap.xml");
  expect(res.status === 200, "sitemap-status", "/sitemap.xml", `status ${res.status}`);
  const valid = XMLValidator.validate(res.body);
  expect(valid === true, "sitemap-xml", "/sitemap.xml", "invalid XML");
  if (res.status !== 200 || valid !== true) return [];

  const parsed = new XMLParser({ isArray: (name) => name === "url" }).parse(res.body) as {
    urlset?: { url?: { loc: string; lastmod?: string }[] };
  };
  const urls = parsed.urlset?.url ?? [];
  expect(urls.length > 0, "sitemap-content", "/sitemap.xml", "no URLs");
  expect(urls.length <= SITEMAP_URL_LIMIT && res.bytes <= 50 * 1024 * 1024, "sitemap-limits", "/sitemap.xml", "limit exceeded");
  expect(new Set(urls.map((u) => u.loc)).size === urls.length, "sitemap-duplicates", "/sitemap.xml", "duplicate URLs");

  const paths: string[] = [];
  for (const { loc, lastmod } of urls) {
    const url = new URL(loc);
    expect(url.origin === siteConfig.url, "sitemap-origin", loc, `must use ${siteConfig.url}`);
    expect(url.pathname === "/" || !url.pathname.endsWith("/"), "sitemap-slash", loc, "trailing slash");
    expect(!lastmod || !Number.isNaN(Date.parse(lastmod)), "sitemap-lastmod", loc, "invalid lastmod");
    expect(!DISALLOWED_PATHS.some((p) => url.pathname.startsWith(p)), "sitemap-robots", loc, "blocked by robots.txt");
    paths.push(`${url.pathname}${url.search}`);
  }
  return paths;
}

async function auditRobots() {
  const { status, body } = await get("/robots.txt");
  expect(status === 200, "robots-status", "/robots.txt", `status ${status}`);
  expect(body.includes(`Sitemap: ${siteConfig.url}/sitemap.xml`), "robots-sitemap", "/robots.txt", "missing sitemap directive");
  expect(!/^Disallow:\s*\/\s*$/im.test(body), "robots-restrictions", "/robots.txt", "site-wide disallow");
  for (const bot of AI_AND_SEARCH_CRAWLERS) {
    expect(body.includes(`User-Agent: ${bot}\n`), "robots-crawlers", "/robots.txt", `${bot} not listed`);
  }
}

async function auditPages(sitemapPaths: string[]) {
  const registry = new Map(staticPages.map((p) => [p.path, p]));
  const queue = [...new Set([...registry.keys(), ...sitemapPaths])];
  const pages: PageFacts[] = [];
  const assets = new Set<string>();

  for (let i = 0; i < queue.length; i++) {
    const path = queue[i]!;
    const res = await get(path);
    expect(res.status === 200, "page-status", path, `status ${res.status} (redirects and errors are not allowed)`);
    if (res.status !== 200 || !res.headers["content-type"]?.includes("text/html")) continue;

    const registered = registry.get(path);
    const result = auditPage(res.body, {
      path,
      production: env.isProduction,
      robotsHeader: res.headers["x-robots-tag"],
      allowNoindex: registered?.noindex,
      canonicalPath: registered?.canonicalPath,
      lengthException: Boolean(registered?.lengthException),
    });
    findings.push(...result.findings);
    pages.push(result.facts);
    if (sitemapPaths.includes(path)) {
      expect(!registered?.noindex && !(env.isProduction && result.facts.noindex), "sitemap-indexable", path, "noindex URL in sitemap");
    }
    for (const link of result.facts.links) {
      const target = internalPath(link, path);
      if (target && !queue.includes(target)) queue.push(target);
    }
    for (const image of result.facts.images) {
      const target = internalPath(image, path);
      if (target) assets.add(target);
    }
  }
  for (const asset of assets) {
    const res = await get(asset);
    expect(res.status === 200, "image-reference", asset, `status ${res.status}`);
  }
  checked.add("duplicate-title").add("duplicate-description");
  findings.push(...findDuplicates(pages));
  for (const name of ["title", "description", "canonical", "headings", "image-alt", "open-graph", "twitter",
    "indexing", "language", "json-ld", "json-ld-consistency", "links", "link-text", "mixed-content",
    "localhost", "preview-domain", "placeholder"]) checked.add(name);
}

async function auditOtherResponses() {
  const missing = await get("/seo-audit-missing-page");
  expect(missing.status === 404, "not-found-status", "/seo-audit-missing-page", `status ${missing.status}`);

  for (const path of ["/llms.txt", "/manifest.webmanifest"]) {
    const res = await get(path);
    expect(res.status === 200, "discovery-files", path, `status ${res.status}`);
    expect(!/\bTODO\b|localhost|\.vercel\.app/.test(res.body), "discovery-content", path, "disallowed content");
  }

  const home = await get("/");
  for (const header of ["content-security-policy", "x-content-type-options", "referrer-policy", "permissions-policy", "x-frame-options"]) {
    expect(Boolean(home.headers[header]), "security-headers", "/", `missing ${header}`);
  }

  const www = await get("/audit?x=1", `www.${siteConfig.domain}`);
  expect(
    www.status === 308 && www.headers.location === `${siteConfig.url}/audit?x=1`,
    "hostname-redirect", "www", `status ${www.status}, location ${www.headers.location}`,
  );

  for (const rule of pathRedirects) {
    if (rule.source.includes(":")) {
      report("warning", "redirects", rule.source, "pattern redirect: verify manually");
      continue;
    }
    const first = await get(rule.source);
    expect([301, 307, 308].includes(first.status), "redirects", rule.source, `status ${first.status}`);
    const target = internalPath(first.headers.location ?? "", rule.source);
    if (target) {
      const final = await get(target);
      expect(final.status === 200, "redirect-chain", rule.source, `destination returns ${final.status}`);
    }
  }
}

function print() {
  const section = (title: string, lines: string[]) => {
    console.log(`\n${title} (${lines.length})`);
    for (const line of lines) console.log(`  - ${line}`);
  };
  const format = (level: Finding["level"]) =>
    findings.filter((f) => f.level === level).map((f) => `[${f.check}] ${f.path}: ${f.message}`);
  const failed = new Set(findings.map((f) => f.check));

  console.log(`SEO audit (${env.isProduction ? "production" : "non-production"} mode)`);
  section("Errors", format("error"));
  section("Warnings", format("warning"));
  section("Passed checks", [...checked].filter((c) => !failed.has(c)).sort());
  section("Deferred checks", [
    "Product, category, blog and pagination pages (not built)",
    "Merchant Center feed consistency (no products)",
    ...(pathRedirects.length === 0 ? ["Path redirect loops and chains on live routes (no redirects configured)"] : []),
  ]);
  section("Owner input required", [
    ...new Set([
      ...format("owner"),
      ...(siteConfig.assets.icons.length === 0 ? ["Favicon, Apple touch icon and manifest icons"] : []),
      ...(siteConfig.niche ? [] : ["Niche and keywords"]),
      ...(siteConfig.business.email || siteConfig.business.phone ? [] : ["Business contact details"]),
    ]),
  ]);
  section("Production verification required", [
    "HTTP to HTTPS redirect, certificate and DNS",
    "Vercel firewall and bot protection do not block crawlers",
    "Google Rich Results Test and Search Console coverage",
    "Core Web Vitals from real-user field data",
  ]);
}

async function main() {
  if (!existsSync(".next/BUILD_ID")) throw new Error("No production build found. Run `npm run build` first.");
  port = await freePort();
  const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port), "-H", "127.0.0.1"], {
    stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, NODE_ENV: "production" },
  });
  try {
    for (let attempt = 0; ; attempt++) {
      if (server.exitCode !== null) throw new Error("Server exited before becoming ready");
      try {
        await get("/robots.txt");
        break;
      } catch (error) {
        if (attempt >= 100) throw error;
        await new Promise((resolve) => setTimeout(resolve, 200));
      }
    }
    await auditRobots();
    await auditPages(await auditSitemap());
    await auditOtherResponses();
  } finally {
    server.kill();
  }
  print();
  process.exitCode = findings.some((f) => f.level === "error") ? 1 : 0;
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
