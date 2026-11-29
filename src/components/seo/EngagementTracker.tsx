"use client";

import { useEffect } from "react";
import { trackEngagement, type EngagementAction } from "@/lib/analytics";

/**
 * Delegated click tracking for secondary engagement signals.
 *
 * These are *not* lead conversions — they only tell Google Ads / GA4 that a
 * visitor showed commercial intent. Genuine leads are tracked separately by
 * `trackConversion()` at the form-success boundary.
 *
 * A single document-level listener is used instead of sprinkling onClick
 * handlers across every phone/email/WhatsApp link: the footer, contact page,
 * legal shell and floating WhatsApp button all render plain anchors, and this
 * keeps those presentational components free of analytics concerns.
 */

interface ClickRule {
  readonly match: (href: string) => boolean;
  readonly action: EngagementAction;
}

const CLICK_RULES: readonly ClickRule[] = [
  { match: (href) => href.startsWith("tel:"), action: "phone_click" },
  { match: (href) => href.startsWith("mailto:"), action: "email_click" },
  {
    match: (href) =>
      href.includes("wa.me") || href.includes("api.whatsapp.com"),
    action: "whatsapp_click",
  },
];

function resolveHref(event: MouseEvent): string | null {
  const target = event.target;
  if (!(target instanceof Element)) return null;

  const anchor = target.closest("a[href]");
  if (!(anchor instanceof HTMLAnchorElement)) return null;

  return anchor.getAttribute("href");
}

export default function EngagementTracker() {
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      let href: string | null = null;
      try {
        href = resolveHref(event);
      } catch {
        return;
      }
      if (!href) return;

      for (const rule of CLICK_RULES) {
        if (rule.match(href)) {
          // Never let a tracking failure interfere with the navigation the
          // visitor actually intended (dialer, mail client, WhatsApp).
          try {
            trackEngagement(rule.action);
          } catch {
            /* analytics must never break the UI */
          }
          return;
        }
      }
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  return null;
}
