# Local Lighthouse results

Fresh Lighthouse 13.9.0 audits were run against the rebuilt local production server on 2026-12-18. One mobile and desktop run was recorded for each of nine representative routes. Home, About, and Services were each run three times per device profile; their median values are shown. Raw JSON is in [`../reports/`](../reports/).

| Route | Profile | Performance | Accessibility | SEO | LCP | TBT | Median Perf / LCP / TBT (3 runs) |
|---|---|---:|---:|---:|---:|---:|---|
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

The AI solution mobile result is the only sampled LCP above 2.5 seconds (3.2 s; performance 93); it is the remaining priority for performance follow-up. The 18-route/profile cases are single runs; only the six critical route/profile combinations have three-run medians. Lighthouse lab scores fluctuate and do not substitute for CrUX field LCP/INP/CLS. No field INP was measured. Lighthouse accessibility is automated and not a WCAG conformance claim; nine Playwright axe scans passed their tested states.
