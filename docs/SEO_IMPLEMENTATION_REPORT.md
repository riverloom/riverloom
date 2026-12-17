# Implementation report

Preserved design, routing, animations and existing analytics. Updated site-config contact label to EQsICJK7hdsZEIO_26sq with environment override; existing contact success callbacks remain the event boundary. No page-load conversion added. Updated metadata robots parsing and removed keywords. Sitemap omits unverified lastmod. Added Solutions footer anchor and project name to portfolio descriptions. Added dependency-free HTTP audit and npm commands.

Not deployed. Before release complete browser conversion, responsive, accessibility and performance testing; review business claims and run official schema validators.

## React and quality remediation

Corrected JSX entity escaping without changing text, replaced effect-only hydration flags with useSyncExternalStore, made decorative particles deterministic, derived static cloud dimensions without effect-driven state, reset route/modal state when identity changes, corrected effect dependencies, renamed a Lucide image icon to avoid semantic ambiguity, and migrated the parallax image to Next Image. Moved the existing beforeInteractive Google bootstrap into the root layout, preserving consent initialization before config and the single loader. Removed an unused lint suppression.

Added .github/workflows/seo.yml without automatic deployment. Full lint, TypeScript/build and the expanded 39-route HTTP audit pass locally. Browser and performance coverage remains incomplete.

## Deployment and rollback preparation

No live deployment performed. Production headers identify Hostinger; repository README recommendations are not proof of the actual server launch configuration. Before deploying, confirm the Hostinger application root, Node version, existing launch command and environment through hPanel. Preserve the current release and environment backup without committing secrets. Deploy the reviewed revision through the existing mechanism; install locked dependencies with npm ci, run lint, TypeScript and npm run build, then use the existing process manager to restart npm run start on its configured port. Run the production HTTP audit and browser smoke checks immediately. Do not replace a Node deployment with a static export: API routes require a server.

Rollback: restore the previously backed-up release/revision and its matching lockfile/build, preserve existing production secrets, restart using the same Hostinger application configuration, and recheck homepage, contact API availability without fake submissions, sitemap and icons. Exact provider controls require inspection of the authenticated hosting setup. Do not deploy until outstanding quality gates are closed and the owner explicitly authorizes release.

## Latest performance and QA work

Preserved Three.js while adapting mobile pixel ratio/mesh detail, pausing offscreen/hidden-tab rendering, avoiding deprecated Clock, and rendering one frame for reduced-motion preference. Critical hero text begins visible while retaining movement. Added supported parser, Playwright and axe development dependencies, browser CI, contrast fixes and associated form labels. Contact API now rejects missing delivery configuration/provider errors instead of falsely acknowledging a lead; returned submission IDs permit separate legitimate inquiries to be counted independently. No deployment occurred.

## Final local release evidence (2026-12-18)

This section and `SEO_VALIDATION_REPORT.md` supersede earlier pending/NO GO notes in the historical narrative. Local production build, TypeScript, strict lint, the 39-route HTTP audit, all 21 browser tests and all eight mocked contact-handler scenarios pass. The full 18-case Lighthouse matrix was rerun after hero fixes, and the work page was refreshed after final keyboard semantics; home, About and Services also have three samples per device profile. The AI solution mobile page still measured LCP 3.2 s / performance 93 in its single run. Axe scans passed but do not prove WCAG conformance. No official external schema validator or hosted CI run is claimed.

Google Ads contact conversion uses the supplied `AW-11365965699/EQsICJK7hdsZEIO_26sq` destination only after the contact API confirms acceptance. Browser coverage proves no event for rejected requests, one for one success, suppression for a duplicate submission ID, and an additional event for a distinct accepted submission. Calls are captured by a stub; no production advertising event or lead was transmitted. Consent Mode remains consent-aware; real post-deployment tag delivery should be checked with Tag Assistant.

**Deployment state:** not deployed. Conditional go for owner-reviewed deployment preparation after verifying Hostinger configuration and setting `RESEND_API_KEY` plus an authorized `CONTACT_FROM_EMAIL`. The user did not authorize deployment. Google recrawl/indexing/favicon/site-name processing is explicitly post-deployment and is not a code-release gate.

## Booking notification closure

The booking webhook now uses the same `RESEND_API_KEY`, required `CONTACT_FROM_EMAIL`, and required valid `CONTACT_EMAIL` configuration as contact submissions. It validates booking UID/title/attendee email, sets the attendee as `replyTo`, derives Resend's supported `Idempotency-Key` from a SHA-256 digest of the booking UID, and returns non-success status for missing configuration or provider failures. Provider details and customer data are not reflected in error bodies. `npm run test:bookings` exercises 14 mocked scenarios; contact regression coverage is 9 mocked scenarios. Resend documents this request option in the installed SDK; real provider behavior and the configured Resend domain remain production-side checks. No actual mail was sent.
