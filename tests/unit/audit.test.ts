import { describe, expect, it } from "vitest";
import { auditPage, findDuplicates } from "@/lib/seo-audit/page";

const html = (head: string, body: string, lang = "en-PK") =>
  `<html lang="${lang}"><head>${head}</head><body>${body}</body></html>`;
const context = { path: "/fixture", production: true, lengthException: true };
const checks = (document: string, extra = {}) =>
  auditPage(document, { ...context, ...extra }).findings.filter((f) => f.level === "error").map((f) => f.check);

describe("auditPage", () => {
  it("reports broken markup", () => {
    const found = checks(
      html(
        '<meta name="robots" content="noindex"><link rel="canonical" href="https://other.example/x">' +
          '<script type="application/ld+json">{</script>',
        '<h1>A</h1><h1></h1><img src="/a.png"><a href="#missing"></a><p>TODO http://localhost:3000</p>',
        "en",
      ),
    );
    for (const check of ["language", "title", "description", "indexing", "canonical", "open-graph", "twitter",
      "headings", "image-alt", "json-ld", "links", "link-text", "placeholder", "localhost"]) {
      expect(found).toContain(check);
    }
  });

  it("allows intentional utility noindex", () => {
    const found = checks(html('<title>T</title><meta name="description" content="D"><meta name="robots" content="noindex">', "<h1>T</h1>"), { allowNoindex: true });
    expect(found).toEqual([]);
  });

  it("requires the noindex header outside production", () => {
    expect(checks(html("", ""), { production: false })).toContain("indexing");
  });

  it("finds duplicate metadata across indexable pages", () => {
    const facts = (path: string) => ({ path, title: "T", description: "D", noindex: false, links: [], images: [] });
    expect(findDuplicates([facts("/a"), facts("/b")])).toHaveLength(2);
  });
});
