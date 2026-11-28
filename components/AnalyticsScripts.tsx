"use client";

import Script from "next/script";
import { useSyncExternalStore } from "react";
import { DENIED, getConsent, subscribeConsent, toConsentMode } from "@/lib/analytics/consent";
import { planTags, type AnalyticsIds } from "@/lib/analytics/plan";

/** IDs are format-validated in config/env.ts, so they are safe to interpolate. */
export function AnalyticsScripts({ ids }: { ids: AnalyticsIds }) {
  const consent = useSyncExternalStore(subscribeConsent, getConsent, () => DENIED);
  const tags = planTags(ids, consent);
  const gtagId = tags.ga4 ?? tags.ads;
  if (!tags.gtm && !gtagId && !tags.meta) return null;

  const bootstrap = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('consent','default',${JSON.stringify(toConsentMode(consent))});`;
  const configs = [tags.ga4, tags.ads].filter(Boolean).map((id) => `gtag('config','${id}');`).join("");
  return (
    <>
      {tags.gtm && (
        <Script id="gtm" strategy="afterInteractive">
          {`${bootstrap}dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});var s=document.createElement('script');s.async=true;s.setAttribute('data-gtm','');s.src='https://www.googletagmanager.com/gtm.js?id=${tags.gtm}';document.head.appendChild(s);`}
        </Script>
      )}
      {gtagId && (
        <>
          <Script id="gtag-config" strategy="afterInteractive">{`${bootstrap}gtag('js',new Date());${configs}`}</Script>
          <Script id="gtag-src" src={`https://www.googletagmanager.com/gtag/js?id=${gtagId}`} strategy="afterInteractive" />
        </>
      )}
      {tags.meta && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${tags.meta}');fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}
