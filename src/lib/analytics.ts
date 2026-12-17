/**
 * Google Ads / GA4 event helpers (client-side only).
 *
 * Design rules:
 *  - NEVER send personal data (name, email, phone, message) in event params.
 *  - Lead conversions fire only after the backend confirms success.
 *  - Duplicate conversions are suppressed within a session and by a dedupe key.
 *  - A missing conversion label skips the event instead of sending a malformed
 *    request to an invalid `send_to` value.
 *  - Tracking never throws into application code.
 */
import { googleAdsConfig, type ConversionAction } from "./site-config";

export type EngagementAction =
  | "phone_click"
  | "email_click"
  | "whatsapp_click"
  | "booking_click"
  | "social_click";

/** Lead conversion retry guard (same submission only) expires after one day. */
const DEDUPE_STORAGE_KEY = "rl_conv_fired";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

/**
 * Typed access to the global `gtag` function.
 * Next.js declares `window.gtag` as optional, so narrow it once here and reuse
 * the non-null reference instead of scattering guards across every caller.
 */
type GtagFn = (...args: unknown[]) => void;

function getGtag(): GtagFn | null {
  if (!isBrowser()) return null;
  const fn = window.gtag;
  return typeof fn === "function" ? (fn as GtagFn) : null;
}

/** Is gtag actually available on the page? */
export function isTrackingReady(): boolean {
  return getGtag() !== null;
}

function readFired(): Record<string, number> {
  if (!isBrowser()) return {};
  try {
    const raw = sessionStorage.getItem(DEDUPE_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

function markFired(key: string): void {
  if (!isBrowser()) return;
  try {
    const fired = readFired();
    fired[key] = Date.now();
    sessionStorage.setItem(DEDUPE_STORAGE_KEY, JSON.stringify(fired));
  } catch {
    /* storage unavailable (private mode) — dedupe degrades gracefully */
  }
}

/** Has this conversion already fired in the current session? */
export function hasFired(key: string): boolean {
  return Boolean(readFired()[key]);
}

/**
 * Send a Google Ads conversion.
 *
 * @param action  Logical action; the label is resolved from configuration.
 * @param slug    Optional discriminator (e.g. service id) for the dedupe key.
 * @returns true when the event was actually dispatched.
 */
export function trackConversion(action: ConversionAction, slug = "default"): boolean {
  const label = googleAdsConfig.conversionLabels[action];

  if (!label) {
    if (process.env.NODE_ENV !== "production") {
      console.info(
        `[analytics] Skipped "${action}" conversion — no label configured. ` +
          `Set the matching NEXT_PUBLIC_GADS_LABEL_* env var.`,
      );
    }
    return false;
  }

  if (!isTrackingReady()) return false;

  const dedupeKey = `${action}:${slug}`;
  const previous = readFired()[dedupeKey];
  if (previous && Date.now() - previous < 24 * 60 * 60 * 1000) return false;

  const gtag = window.gtag;
  if (typeof gtag !== "function") return false;

  try {
    gtag("event", "conversion", {
      send_to: `${googleAdsConfig.adsId}/${label}`,
      // No PII, no form content — value/currency only when genuinely known.
      event_callback: () => undefined,
    });
    markFired(dedupeKey);
    return true;
  } catch {
    return false;
  }
}

/**
 * Send a GA4-style engagement event.
 * These are secondary signals — never counted as lead conversions.
 */
export function trackEngagement(
  action: EngagementAction,
  params: Record<string, string | number> = {},
): void {
  if (!isTrackingReady()) return;

  const gtag = window.gtag;
  if (typeof gtag !== "function") return;

  const target = googleAdsConfig.ga4Id || googleAdsConfig.adsId;

  try {
    gtag("event", action, {
      send_to: target,
      ...params,
    });
  } catch {
    /* never break the UI over analytics */
  }
}

/** Send a page_view on client-side route change (GA4 only). */
export function trackPageView(path: string): void {
  if (!googleAdsConfig.ga4Id || !isTrackingReady()) return;

  const gtag = window.gtag;
  if (typeof gtag !== "function") return;

  try {
    gtag("config", googleAdsConfig.ga4Id, {
      page_path: path,
    });
  } catch {
    /* no-op */
  }
}
