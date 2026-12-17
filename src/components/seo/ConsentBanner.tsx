"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { readConsent, writeConsent, type ConsentValue } from "@/lib/consent";

/**
 * Cookie / advertising consent prompt.
 *
 * Shown only when no decision has been stored. Accepting or declining writes the
 * decision and lets `<GoogleTag />` push the Consent Mode update — the banner
 * never talks to gtag directly, so there is exactly one code path.
 */
export default function ConsentBanner() {
  const [isVisible, setIsVisible] = useState(false);
  const [lastChoice, setLastChoice] = useState<ConsentValue | null>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    // Defer to the next frame so the banner does not compete with hydration.
    const frame = requestAnimationFrame(() => {
      setLastChoice(readConsent());
      setIsVisible(readConsent() === null);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const decide = (value: ConsentValue) => {
    writeConsent(value);
    setLastChoice(value);
    setIsVisible(false);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          role="dialog"
          aria-modal="false"
          aria-label="Cookie and advertising consent"
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.35, ease: [0.19, 1, 0.22, 1] }}
          className="fixed bottom-4 left-4 right-4 z-[60] mx-auto w-auto max-w-3xl rounded-2xl border border-[#E7E2D8] bg-[#F8F6F1] p-5 shadow-[0_16px_48px_rgba(8,28,21,0.18)] md:bottom-6 md:left-6 md:right-auto md:p-6"
        >
          <p className="mb-1 text-[15px] font-semibold text-[#1C1C1C]">
            We use cookies for analytics and advertising
          </p>
          <p className="mb-4 text-[14px] leading-relaxed text-[#5A6660]">
            These help us measure site performance and improve our Google Ads
            campaigns. Nothing is set until you choose. Read our{" "}
            <Link
              href="/privacy-policy"
              className="font-medium text-[#087443] underline decoration-[#169B62]/40 underline-offset-2 hover:decoration-[#169B62]"
            >
              privacy policy
            </Link>
            .
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => decide("denied")}
              className="order-2 rounded-full border border-[#D6D0C4] px-6 py-2.5 text-[14px] font-medium text-[#1C1C1C] transition-colors hover:border-[#1C1C1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#169B62] sm:order-1"
            >
              Decline
            </button>
            <button
              type="button"
              onClick={() => decide("granted")}
              className="order-1 rounded-full bg-[#169B62] px-6 py-2.5 text-[14px] font-semibold text-[#081C15] transition-colors hover:bg-[#1FC77E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081C15] sm:order-2"
            >
              Accept
            </button>
          </div>
        </motion.div>
      )}

      {/* Allow visitors to change their mind later. */}
      {!isVisible && lastChoice !== null && (
        <button
          type="button"
          onClick={() => setIsVisible(true)}
          className="sr-only focus:not-sr-only focus:fixed focus:bottom-4 focus:left-4 focus:z-[60] focus:rounded-full focus:border focus:border-[#E7E2D8] focus:bg-[#F8F6F1] focus:px-4 focus:py-2 focus:text-[13px] focus:font-medium focus:text-[#1C1C1C]"
        >
          Cookie settings
        </button>
      )}
    </AnimatePresence>
  );
}
