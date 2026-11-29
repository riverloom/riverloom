/**
 * Cookie / advertising consent state (Google Consent Mode v2).
 *
 * The site only uses analytics and advertising measurement — there is no
 * functional or personalisation cookie that requires blocking. Consent Mode
 * therefore defaults the *advertising and analytics* signals to `denied` and
 * lets the banner grant them.
 *
 * The stored value is intentionally tiny and non-identifying:
 *   localStorage["rl_consent"] = "granted" | "denied"
 */

export const CONSENT_STORAGE_KEY = "rl_consent";
export const CONSENT_EVENT = "rl-consent-change";

export type ConsentValue = "granted" | "denied";

/**
 * Shape of the Consent Mode v2 default/update payload.
 * The index signature lets the object be passed straight to `gtag('consent', …)`.
 */
export interface ConsentState {
  ad_storage: ConsentValue;
  ad_user_data: ConsentValue;
  ad_personalization: ConsentValue;
  analytics_storage: ConsentValue;
  [key: string]: ConsentValue;
}

export const DENIED_STATE: ConsentState = {
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
  analytics_storage: "denied",
};

export const GRANTED_STATE: ConsentState = {
  ad_storage: "granted",
  ad_user_data: "granted",
  ad_personalization: "granted",
  analytics_storage: "granted",
};

/** Read the persisted decision, or null when the visitor has not decided yet. */
export function readConsent(): ConsentValue | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return raw === "granted" || raw === "denied" ? raw : null;
  } catch {
    return null;
  }
}

/**
 * Persist a decision and notify listeners.
 * The gtag consent update itself is issued by `<GoogleTag />`.
 */
export function writeConsent(value: ConsentValue): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, value);
  } catch {
    /* storage blocked — consent applies to this page view only */
  }
  window.dispatchEvent(
    new CustomEvent<ConsentValue>(CONSENT_EVENT, { detail: value }),
  );
}

/** Push a `consent` update into dataLayer, if gtag is present. */
export function applyConsent(state: ConsentState): void {
  if (typeof window === "undefined") return;
  const gtag = window.gtag;
  if (typeof gtag !== "function") return;
  try {
    gtag("consent", "update", state);
  } catch {
    /* no-op */
  }
}
