"use client";

import Script from "next/script";
import { useConsent } from "@/context/ConsentContext";
import { GA_MEASUREMENT_ID, META_PIXEL_ID } from "@/lib/analytics-ids";

/**
 * Carica GA4 e Meta Pixel solo dopo consenso marketing esplicito.
 * Il noscript del pixel viene mostrato solo con consenso (fallback JS disabilitato).
 */
export default function ConsentAwareScripts() {
  const { marketingAccepted, hydrated } = useConsent();

  if (!hydrated || !marketingAccepted) return null;

  return (
    <>
      {/* Connessioni speculative a terze parti attivate SOLO dopo consenso. */}
      <link rel="preconnect" href="https://www.googletagmanager.com" crossOrigin="" />
      <link rel="preconnect" href="https://www.google-analytics.com" crossOrigin="" />
      <link rel="preconnect" href="https://connect.facebook.net" crossOrigin="" />
      <link rel="dns-prefetch" href="https://www.facebook.com" />

      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}');`}
      </Script>

      <Script id="meta-pixel" strategy="afterInteractive">
        {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL_ID}');fbq('track','PageView');`}
      </Script>

      {/* Pixel noscript: deve restare <img> statico (non next/image). */}
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
          alt=""
        />
      </noscript>
    </>
  );
}
