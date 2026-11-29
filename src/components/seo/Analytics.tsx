"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { googleAdsConfig } from "@/lib/site-config";
import { trackPageView } from "@/lib/analytics";

/**
 * Microsoft Clarity.
 *
 * Loaded with `afterInteractive` so it never blocks rendering. Google tag
 * loading lives in `<GoogleTag />` — this file deliberately no longer contains
 * a second `gtag/js` loader, which previously caused gtag.js to be downloaded
 * and initialised twice on every page.
 */
export function MicrosoftClarity() {
  const clarityId = googleAdsConfig.clarityId;
  if (!clarityId) return null;

  return (
    <Script id="clarity-init" strategy="afterInteractive">
      {`
        (function(c,l,a,r,i,t,y){
          c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
          t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;
          y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
        })(window, document, 'clarity', 'script', '${clarityId}');
      `}
    </Script>
  );
}

/**
 * GA4 page_view on client-side navigation.
 *
 * The initial page load is already counted by `gtag('config', ...)`, so this
 * effect skips the first render. Without that guard every landing page was
 * counted twice.
 */
export function RouteChangeTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;

    // First render: gtag('config') already sent the initial page_view.
    const navigationEntry =
      typeof performance !== "undefined"
        ? (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)
        : undefined;

    const isInitialLoad = navigationEntry
      ? performance.now() < 3000 && navigationEntry.type === "navigate"
      : false;

    if (isInitialLoad) {
      // Mark the session so subsequent route changes are tracked.
      consumedInitialLoad = true;
      return;
    }

    trackPageView(pathname);
  }, [pathname]);

  return null;
}

/** Module-level flag: the initial page_view has been accounted for. */
let consumedInitialLoad = false;

/**
 * Kept as a named export for backwards compatibility with the previous
 * analytics API surface. Delegates to the RouteChangeTracker implementation.
 */
export function PageviewTracker() {
  return <RouteChangeTracker />;
}

export { consumedInitialLoad };
