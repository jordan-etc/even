import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { describe, expect, it } from "vitest";
import { GET as llms } from "@/app/llms.txt/route";
import manifest from "@/app/manifest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import nextConfig from "@/next.config";
import { DISALLOWED_PATHS } from "@/lib/robots";

describe("metadata routes", () => {
  it("serves only genuine canonical sitemap URLs", async () => {
    expect(await sitemap()).toEqual([
      { url: "https://eventone.pk", lastModified: "2026-11-28", changeFrequency: "weekly", priority: 1 },
    ]);
  });

  it("applies private restrictions to every listed crawler", () => {
    const { rules, sitemap: url } = robots();
    const [group, ...others] = Array.isArray(rules) ? rules : [rules];
    expect(others).toEqual([]);
    expect(group?.userAgent).toEqual(expect.arrayContaining(["*", "GPTBot", "ClaudeBot", "PerplexityBot"]));
    expect(group?.disallow).toEqual([...DISALLOWED_PATHS]);
    expect(url).toBe("https://eventone.pk/sitemap.xml");
  });

  it("serves llms.txt without placeholders", async () => {
    const response = llms();
    const text = await response.text();
    expect(response.headers.get("content-type")).toContain("text/plain");
    expect(text).toContain("# Eventone");
    expect(text).not.toMatch(/TODO|null|undefined|localhost/);
  });

  it("omits unsupplied brand assets from the manifest", () => {
    expect(manifest()).toMatchObject({ name: "Eventone", icons: [] });
    expect(manifest()).not.toHaveProperty("theme_color");
  });
});

describe("framework configuration", () => {
  const config = nextConfig(PHASE_PRODUCTION_BUILD);

  it("redirects www permanently and disallows trailing slashes", async () => {
    expect(config.trailingSlash).toBe(false);
    expect((await config.redirects!())[0]).toMatchObject({
      destination: "https://eventone.pk/:path*", permanent: true,
    });
  });

  it("applies security headers to every route", async () => {
    const [global] = await config.headers!();
    expect(global?.source).toBe("/:path*");
    expect(global?.headers.map((h) => h.key)).toContain("Content-Security-Policy");
  });
});
