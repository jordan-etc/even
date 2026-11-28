"use client";

import { siteConfig } from "@/config/site";

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang={siteConfig.language}>
      <body>
        <title>{`Error | ${siteConfig.name}`}</title>
        <main>
          <h1>Something went wrong</h1>
          <button type="button" onClick={() => retry()}>Try again</button>
        </main>
      </body>
    </html>
  );
}
