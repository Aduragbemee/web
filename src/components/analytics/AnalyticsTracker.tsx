"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function AnalyticsTracker() {
  const pathname = usePathname();
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (!gaId) return;
    try {
      const raw = localStorage.getItem("ags_cookie_consent");
      if (raw) {
        const parsed = JSON.parse(raw);
        setAllowed(Boolean(parsed.analytics));
      }
    } catch {
      // ignore
    }
  }, [gaId, pathname]);

  useEffect(() => {
    if (!allowed || !gaId || !window.gtag) return;
    window.gtag("config", gaId, { page_path: pathname });
  }, [allowed, gaId, pathname]);

  if (!gaId || !allowed) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
        strategy="afterInteractive"
      />
      <Script id="ags-ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', '${gaId}', { anonymize_ip: true });
        `}
      </Script>
    </>
  );
}
