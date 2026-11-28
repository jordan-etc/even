import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";
import { env } from "./config/env";
import { hostRedirects, pathRedirects, validateRedirects } from "./config/redirects";
import { buildHeaderRules } from "./lib/security/headers";

const redirectErrors = validateRedirects(pathRedirects);
if (redirectErrors.length > 0) throw new Error(`Invalid redirects:\n- ${redirectErrors.join("\n- ")}`);

export default function nextConfig(phase: string): NextConfig {
  return {
    reactStrictMode: true,
    poweredByHeader: false,
    trailingSlash: false,
    typedRoutes: true,
    images: { formats: ["image/avif", "image/webp"], remotePatterns: [] },
    headers: async () => buildHeaderRules(env, phase === PHASE_DEVELOPMENT_SERVER),
    redirects: async () => [...hostRedirects, ...pathRedirects],
  };
}
