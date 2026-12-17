# SEO and release validation

**Validation date:** 2026-12-18 (local production build, not deployed). **Decision: CONDITIONAL GO for owner-reviewed deployment preparation; deployment itself remains unauthorized and not performed.** No Google re-crawl or Search appearance change is claimed.

**Issue accounting:** 9 confirmed implementation findings were addressed locally: duplicate portfolio metadata, missing Solutions-index discovery link, inaccurate sitemap modification dates, faulty noindex parsing in the audit, missing/incorrect contact conversion wiring, false-success handling when mail delivery is unconfigured, animated hero content delaying mobile LCP, a contrast defect, and inaccessible work-card/dialog keyboard interaction. All 9 are covered by the final local checks or code review. One measurable performance opportunity remains: mobile LCP on the AI solution detail page was 3.2 s in its single Lighthouse sample. The 34 discovered and two crawled Search Console URLs cannot be root-caused or counted as resolved without their URL-level exports; Google processing is external.

## Verified local gates

- Production build completed successfully before this final documentation pass; TypeScript completed with zero errors.
- ESLint with `--max-warnings 0`: pass.
- Local SEO HTTP audit against `http://localhost:3009`: **39 route-registry entries, zero failures**. Checks include sitemap coverage/duplicates, rendered metadata and canonicals, index directives, HTML content type, structured-data JSON and entity presence, crawlable links, referenced assets/icons, redirect behavior, robots sitemap declaration, and missing-route 404.
- Playwright: **21/21 pass** on the final build. Nine representative public routes at six widths (360, 390, 768, 1024, 1440, 1920); nine axe scans against WCAG 2.0/2.1/2.2 A/AA tags; mocked contact error/success/duplicate/distinct-lead conversion cases; keyboard skip link, mobile-nav Escape, reduced-motion screenshots, and work-card/dialog focus trapping, Escape, and focus restoration.
- Contact handler: **9/9 mocked scenarios pass** (missing API key/sender/recipient, provider rejection/timeout, invalid input, correct delivery addressing/Reply-To, and distinct accepted requests). No mail-provider requests were made.
- Booking handler: **14 mocked scenarios pass**. Tests verify required configuration, sender/recipient, Reply-To, invalid payloads/UIDs, provider rejection/exceptions, stable retry keys, distinct UID keys, conflict failures, and sanitized responses. No mail-provider requests were made.
- Conversion browser regression: failed submission and page view emit zero conversions; one accepted submission emits one; same-submission duplicate remains one; a separate accepted submission emits a second. `gtag` is stubbed and all contact requests are intercepted; no real ad event or inquiry was sent.
- `npm audit --omit=dev`: zero vulnerabilities. `git diff --check`: pass.
- Local static favicon assets validated in prior checks for correct raster dimensions and valid ICO; live favicon URL was observed HTTP 200 / `image/png`. These checks do not establish Googlebot access or Google selection.

## Lighthouse results

Lighthouse **13.9.0**, local production server, headless Chrome, desktop preset and default mobile profile. Raw JSON is retained under `../reports/final-*.json`; the home/About/Services repeat samples are `../reports/repeat-*.json`. The matrix covers nine representative routes and both device profiles (18 single-run audits). Home, About, and Services were measured three times per profile; the table reports the median of performance score, LCP, and TBT for those six cases. Scores are lab measurements and can vary by run; these are not field Core Web Vitals or INP.

| Route | Profile | Performance | Accessibility | SEO | LCP | TBT | Repeated median (Perf / LCP / TBT) |
|---|---:|---:|---:|---:|---:|---:|---|
| Home | Mobile | 97 | 100 | 100 | 1.20 s | 202 ms | 97 / 1.20 s / 202 ms |
| Home | Desktop | 100 | 100 | 100 | 0.32 s | 50 ms | 100 / 0.32 s / 49 ms |
| About | Mobile | 100 | 98 | 100 | 1.20 s | 17 ms | 100 / 1.20 s / 17 ms |
| About | Desktop | 100 | 95 | 100 | 0.32 s | 0 ms | 100 / 0.32 s / 0 ms |
| Services | Mobile | 98 | 98 | 100 | 2.00 s | 17 ms | 100 / 1.20 s / 16 ms |
| Services | Desktop | 100 | 98 | 100 | 0.32 s | 0 ms | 100 / 0.32 s / 0 ms |
| AI service | Mobile | 100 | 99 | 100 | 1.20 s | 0 ms | — |
| AI service | Desktop | 100 | 99 | 100 | 0.32 s | 0 ms | — |
| Solutions | Mobile | 100 | 98 | 100 | 1.20 s | 9 ms | — |
| Solutions | Desktop | 100 | 98 | 100 | 0.32 s | 0 ms | — |
| AI solution | Mobile | 93 | 99 | 100 | 3.20 s | 0 ms | — |
| AI solution | Desktop | 98 | 99 | 100 | 1.09 s | 0 ms | — |
| Work | Mobile | 100 | 99 | 100 | 1.20 s | 38 ms | — |
| Work | Desktop | 100 | 95 | 100 | 0.32 s | 0 ms | — |
| Case study | Mobile | 100 | 95 | 100 | 1.20 s | 0 ms | — |
| Case study | Desktop | 100 | 98 | 100 | 0.32 s | 0 ms | — |
| Contact | Mobile | 100 | 99 | 100 | 1.20 s | 4 ms | — |
| Contact | Desktop | 100 | 99 | 100 | 0.32 s | 0 ms | — |

The AI solution mobile page is the only sampled page exceeding the 2.5 s good-LCP lab threshold (3.2 s) and has the lowest sampled performance score (93). Its LCP breakdown attributes 2.814 s to time-to-first-byte and only about 54 ms to element render delay; this points to server response/measurement variance rather than a client-side hero/image/font delay. No speculative content or animation change was made. Re-measure from the actual production region and inspect hosting/server timing before changing the page. Lighthouse accessibility scores range 95–100, while axe scans found no violations in tested states; neither establishes complete WCAG conformance. The full Lighthouse matrix is one run per route/profile; only the six critical page/profile pairs have medians.

## Remaining external checks and deployment prerequisites

- Confirm the production hosting application root, launch command, Node runtime and required environment in Hostinger; set `RESEND_API_KEY` and a verified authorized `CONTACT_FROM_EMAIL` before enabling inquiries. Never commit credentials. Without those values the API intentionally returns 503 rather than false success.
- Deploy only after explicit owner authorization. Then run live URL tests, verify sitemap/robots/icons and contact delivery, submit the sitemap, inspect priority URLs, and monitor Google processing. These are post-deployment actions, not local code defects.
- The supplied Search Console report did not include the individual 34 discovered-not-indexed and two crawled-not-indexed URL exports. URL-by-URL cause attribution is therefore not verifiable. Request the exports and reconcile them with `SEO_ROUTE_INVENTORY.md` after release.
- Structured data parses and expected WebSite/Organization entities are present in local rendered HTML. Google's Rich Results Test and Schema.org Validator were not run; manually validate the deployed public homepage and representative service/case-study pages. No fabricated review/rating schema is used.
- No hosted GitHub Actions run was performed; the workflow is configured in `.github/workflows/seo.yml`, and only local checks are claimed.
- Google favicon/site-name refresh, indexing, sitelinks, rankings, and organic conversion outcomes are outside repository verification and are not promised.

## Captured browser screenshots

The Playwright test captured mobile and desktop home screenshots under the passing run's `test-results/` output. They are local ignored test artifacts, intended for visual review; they are not production captures or before/after proof.
