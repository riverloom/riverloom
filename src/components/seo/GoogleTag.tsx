"use client";

import { useEffect } from "react";
import Script from "next/script";
import { googleAdsConfig } from "@/lib/site-config";
import {
  CONSENT_EVENT,
  DENIED_STATE,
  GRANTED_STATE,
  applyConsent,
  readConsent,
  type ConsentValue,
} from "@/lib/consent";

/**
 * Google tag (gtag.js) — single loader for Google Ads + optional GA4.
 *
 * Load order matters:
 *  1. `beforeInteractive` bootstrap defines `dataLayer`/`gtag` and pushes the
 *     Consent Mode v2 *default*. This must exist before gtag.js arrives,
 *     otherwise the first hits are sent with no consent state at all.
 *  2. `afterInteractive` loads gtag.js from the correct `gtag/js` endpoint —
 *     never `gtm.js`, which is a different product and would break Ads.
 *  3. The `config` call for the AW- destination (and GA4, if configured) runs
 *     in the same bootstrap, immediately after the consent default, so it can
 *     never be lost to a hydration failure. It executes exactly once.
 *
 * Both the AW id and the GA4 id are served through this one loader, so gtag.js
 * is never downloaded twice (the previous implementation double-initialised GA).
 */
export default function GoogleTag() {
  const { adsId, ga4Id } = googleAdsConfig;

  /**
   * Re-issue the consent update whenever the visitor changes their choice.
   * The default is computed in the bootstrap script below.
   */
  useEffect(() => {
    const handleConsentChange = (event: Event) => {
      const value = (event as CustomEvent<ConsentValue>).detail;
      applyConsent(value === "granted" ? GRANTED_STATE : DENIED_STATE);
    };

    window.addEventListener(CONSENT_EVENT, handleConsentChange);
    return () => window.removeEventListener(CONSENT_EVENT, handleConsentChange);
  }, []);

  /**
   * Google's documented order, in one inline block:
   *   dataLayer stub → js → consent default → config
   *
   * The `config` call MUST live here rather than in a separate
   * `afterInteractive` script: that strategy is injected during hydration, so a
   * slow or failed hydration would leave gtag.js loaded but never configured
   * for AW-11365965699, and no Ads hits would ever be sent.
   */
  const bootstrapScript = `
    window.dataLayer = window.dataLayer || [];
    function gtag(){ window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('js', new Date());

    (function () {
      var state = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' };
      try {
        if (window.localStorage.getItem('rl_consent') === 'granted') {
          state = { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' };
        }
      } catch (e) {}
      // Consent Mode v2 default must be pushed BEFORE any config/event hit.
      gtag('consent', 'default', Object.assign({ wait_for_update: 500 }, state));
      gtag('set', 'url_passthrough', true);
      gtag('set', 'ads_data_redaction', state.ad_storage === 'denied');
      gtag('config', '${adsId}');${ga4Id ? `\n      gtag('config', '${ga4Id}');` : ""}
    })();
  `;

  return (
    <>
      <Script id="gtag-bootstrap" strategy="beforeInteractive">
        {bootstrapScript}
      </Script>

      <Script
        id="gtag-loader"
        src={`https://www.googletagmanager.com/gtag/js?id=${adsId}`}
        strategy="afterInteractive"
      />
    </>
  );
}

/**
 * Applies the visitor's stored consent as soon as the bundle is interactive.
 * Guards against the `beforeInteractive` bootstrap reading storage in browsers
 * where it is blocked (e.g. Safari private mode returns null).
 */
export function ConsentRestore() {
  useEffect(() => {
    const stored = readConsent();
    if (stored) {
      applyConsent(stored === "granted" ? GRANTED_STATE : DENIED_STATE);
    }
  }, []);

  return null;
}
