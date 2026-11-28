import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { AnalyticsScripts } from "@/components/AnalyticsScripts";
import { env } from "@/config/env";
import { siteConfig } from "@/config/site";
import "./globals.css";

// Canonical and Open Graph values are set per page through buildMetadata().
export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  applicationName: siteConfig.name,
  verification: {
    google: env.verification.google,
    other: env.verification.bing ? { "msvalidate.01": env.verification.bing } : undefined,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: siteConfig.assets.themeColor ?? undefined,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang={siteConfig.language}>
      <body>
        <a href="#main-content">Skip to content</a>
        <main id="main-content" tabIndex={-1}>{children}</main>
        {env.analytics.enabled && <AnalyticsScripts ids={env.analytics} />}
        {env.vercelInsights && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
      </body>
    </html>
  );
}
