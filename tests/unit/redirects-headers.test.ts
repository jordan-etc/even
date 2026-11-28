import { describe, expect, it } from "vitest";
import { parseEnv } from "@/config/env";
import { pathRedirects, validateRedirects } from "@/config/redirects";
import { buildCsp, buildHeaderRules } from "@/lib/security/headers";
import { redact } from "@/lib/security/logger";
import { findSecrets } from "@/lib/security/secrets";
import { internalPath, safeText } from "@/lib/validation/input";

const rule = (source: string, destination: string) => ({ source, destination, permanent: true });
const production = { VERCEL_ENV: "production", NEXT_PUBLIC_SITE_URL: "https://eventone.pk" };

describe("redirects", () => {
  it("accepts the configured rules", () => expect(validateRedirects(pathRedirects)).toEqual([]));
  it("detects loops", () => {
    expect(validateRedirects([rule("/a", "/b"), rule("/b", "/a")]).join()).toContain("chain or loop");
  });
  it("detects chains through absolute URLs", () => {
    expect(validateRedirects([rule("/a", "https://eventone.pk/b"), rule("/b", "/c")])).toHaveLength(1);
  });
  it.each([
    [rule("/a", "/a")], [rule("a", "/b")], [rule("/a", "http://x.com")], [rule("/a", "//x.com")],
  ])("rejects %o", (bad) => expect(validateRedirects([bad]).length).toBeGreaterThan(0));
});

describe("security headers", () => {
  const keys = (env: Record<string, string>) => buildHeaderRules(parseEnv(env))[0]!.headers.map((h) => h.key);

  it("noindexes non-production only", () => {
    expect(keys({ VERCEL_ENV: "preview" })).toContain("X-Robots-Tag");
    expect(keys(production)).not.toContain("X-Robots-Tag");
  });
  it("noindexes utility routes in production", () => {
    expect(buildHeaderRules(parseEnv(production)).map((r) => r.source)).toContain("/checkout/:path*");
  });
  it("sends HSTS only when explicitly enabled in production", () => {
    expect(keys(production)).not.toContain("Strict-Transport-Security");
    expect(keys({ ...production, ENABLE_HSTS: "true" })).toContain("Strict-Transport-Security");
    expect(keys({ ENABLE_HSTS: "true" })).not.toContain("Strict-Transport-Security");
  });
  it("keeps the CSP strict by default", () => {
    const csp = buildCsp(parseEnv(production));
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toMatch(/unsafe-eval|googletagmanager|facebook/);
  });
  it("opens analytics hosts only when configured", () => {
    const csp = buildCsp(parseEnv({ NEXT_PUBLIC_ANALYTICS_ENABLED: "true", NEXT_PUBLIC_GA4_ID: "G-ABC123" }));
    expect(csp).toContain("googletagmanager");
    expect(csp).not.toContain("facebook");
  });
});

describe("input, logging and secrets", () => {
  it("cleans text", () => expect(safeText(10).parse(` a${String.fromCharCode(0)}b `)).toBe("ab"));
  it("blocks open redirects", () => {
    for (const bad of ["//evil.com", "https://evil.com", "/\\evil.com"]) {
      expect(internalPath.safeParse(bad).success).toBe(false);
    }
    expect(internalPath.safeParse("/ok?a=1").success).toBe(true);
  });
  it("redacts sensitive fields", () => {
    expect(redact({ user: { email: "a@b.c", id: 1 } })).toEqual({ user: { email: "[redacted]", id: 1 } });
  });
  it("finds secrets", () => {
    expect(findSecrets(`key = AKIA${"A".repeat(16)}`)).toContain("AWS access key");
    expect(findSecrets("nothing here")).toEqual([]);
  });
});
