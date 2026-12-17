import { googleAdsConfig } from "./site-config";

export function googleTagBootstrap() {
  const { adsId, ga4Id } = googleAdsConfig;
  return `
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

}
