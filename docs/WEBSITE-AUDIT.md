# RiverLoom Website Audit

**Site:** https://riverloom.in
**Company:** RiverLoom Studio Private Limited
**Stack:** Next.js 15.5 (App Router) · React 19 · TypeScript · Tailwind CSS 4
**Audit scope:** full repository + production behaviour
**Status:** implementation complete, verification in [VERIFICATION-REPORT.md](./VERIFICATION-REPORT.md)

---

## 1. Architecture (as found)

| Layer | Detail |
|---|---|
| Framework | Next.js 15.5.19, App Router, React Server Components |
| Rendering | Static prerender (SSG) for all marketing pages; `●` SSG via `generateStaticParams` for `/process/[phase]` and `/work/[slug]` |
| Styling | Tailwind CSS 4 via `@tailwindcss/postcss` |
| Animation | Framer Motion 12, GSAP 3, Three.js / react-three-fiber (hero scene) |
| Forms | `react-hook-form` + native `fetch` to `/api/contact` and `/api/bookings` (Route Handlers) |
| Email | Resend (`resend` SDK) |
| Deployment | Vercel-compatible; `next.config.ts` holds redirects, rewrites, CSP and cache headers |
| Env | `.env.example` documents all public vars; `NEXT_PUBLIC_*` only |

**Result: 47 prerendered routes, 39 indexable public URLs.**

This is *not* a client-side SPA. Every page is server-rendered HTML containing full
metadata in the initial response. The indexing problem was therefore **not**
"Google can't see the content" — it was a set of metadata defects, detailed below.

---

## 2. Public route inventory

**Top-level (12):** `/`, `/services`, `/solutions`, `/work`, `/process`, `/about`,
`/contact`, `/careers`, `/privacy-policy`, `/terms-and-conditions`,
`/refund-policy`, `/cancellation-policy`

**Service pages (8):** `ai-solutions`, `platform-engineering`, `custom-software`,
`saas-crm-erp`, `mobile-development`, `cloud-devops`, `digital-marketing`,
`web-development`

**Solution pages (6):** `ai-engineering`, `security`, `cloud`, `performance`,
`partnership`, `business`

**Process phases (4, dynamic):** `discovery`, `strategy`, `development`, `launch`

**Case studies (9, dynamic):** `chandriva-club`, `malwarex`, `wordique`,
`visilearn`, `buildhub`, `universe`, `apoet`, `word-search`, `ball-sort`

**Non-indexable by design:** `/api/*` (Route Handlers), `/_next/*` (build output)

---

## 3. Root causes of the reported problems

### 3.1 Poor indexing despite 5 months live

**Cause A — Service and solution pages emitted empty `Service` schema nodes.**

Nine pages called the schema builder with the old positional signature:

```ts
serviceSchema(content.title, content.description, path)   // ❌ wrong shape
```

but the builder takes an object:

```ts
serviceSchema({ name, description, path, serviceType })   // ✅
```

Result: `name: undefined`, `description: undefined`, `serviceType: undefined`.
`JSON.stringify` silently omits undefined keys, so Google received
`{"@type":"Service","url":"https://riverloom.in","provider":{…}}` — a `Service`
with **no name**. Invalid, discarded, no service-level entity signal.

**Cause B — Nine pages hand-assembled `openGraph`/`twitter` without images.**

These pages built their own metadata objects instead of using the central
factory. Hand-assembly dropped `images` from both OG and Twitter blocks and
omitted `alternates.canonical` entirely. So nine of the most commercially
important pages had **no canonical URL and no social image**.

**Cause C — Four `/process/*` pages canonicalised to the homepage.**

The root layout sets `alternates.canonical: "/"`. `generateMetadata` on
`/process/[phase]` returned `{ title, description }` — Next.js *merges*
metadata down the tree rather than replacing it, so the inherited homepage
canonical survived. All four phase pages told Google:
"This content belongs to https://riverloom.in". Google duly dropped them.

**Cause D — Over-length meta descriptions.**

Eight case-study pages reused full long-form `description` fields (up to 223
chars) as meta descriptions. Six more (homepage, `/services`, `/about`, and
three service pages) ran 162–192 chars. Truncated mid-sentence in SERPs.

### 3.2 Favicon not appearing in Google

Google's favicon requirements are stricter than browser favicon support:
square, a multiple of 48px, crawlable, stable URL.

The brand mark is `logo.png` at **356×344** — *nearly* square but not square,
so it is ineligible. A correct square icon set existed in `/public` but
structured-data `logo` pointed at nothing square-and-canonical, and the
`<link rel="icon">` set was only partially complete.

### 3.3 Open Graph image not appearing

- `og:image` pointed at a path that did not resolve to the intended artwork.
- The 9 hand-assembled pages had **no** `og:image` at all.
- The existing artwork was 1535×1024 (3:2), not the 1.91:1 that platforms
  expect — so even where present it risked awkward cropping.

### 3.4 Google Ads tag

No `gtag.js` loader and no `AW-11365965699` configuration were present.

### 3.5 Conversion tracking

None. No event infrastructure, no dedupe, no separation of lead conversions
from engagement clicks.

### 3.6 Instagram

Already present in the footer and correct — `target="_blank"`,
`rel="noopener noreferrer"`, accessible label `Visit RiverLoom on Instagram`,
clean URL with no tracking parameters. **No change required.** It was
additionally added to `Organization.sameAs` so the profile is machine-readable.

---

## 4. Files changed

| File | Change |
|---|---|
| `src/lib/metadata.ts` | Added `clampDescription()`; central factory now clamps descriptions |
| `src/lib/site-config.ts` | Shortened 3 over-length descriptions; added `googleAdsConfig`; added `logoSquare`, `instagram` |
| `src/lib/service-seo.ts` | Added optional `metaDescription` override |
| `src/data/service-content.ts` | Shortened 3 over-length `metaDesc` values |
| `src/app/process/[phase]/page.tsx` | Migrated to `createMetadata` (fixes canonical cascade) |
| `src/app/services/*/page.tsx` (8) | Migrated to `servicePageMetadata`/`servicePageJsonLd` (fixes schema + OG) |
| `src/app/solutions/*/page.tsx` (6) | Same migration |
| `src/lib/schema.ts` | `serviceSchema` object signature; Organization `sameAs` + square logo |
| `src/components/seo/GoogleTag.tsx` | gtag.js loader + Consent Mode v2 bootstrap |
| `src/components/seo/EngagementTracker.tsx` | Delegated click tracking for tel/mailto/WhatsApp/social |
| `src/lib/analytics.ts` | `trackConversion` / `trackEngagement` / `trackPageView` |
| `src/lib/consent.ts` | Consent Mode v2 state + persistence |
| `src/components/seo/ConsentBanner.tsx` | Consent UI |
| `src/app/layout.tsx` | Mounts tag, consent, clarity, engagement tracker |
| `src/app/robots.ts` | Generated robots with sitemap + social-crawler allowances |
| `src/app/sitemap.ts` | Generated from `indexableRoutes` |
| `src/lib/routes.ts` | Single source of truth for indexable routes |
| `next.config.ts` | CSP, HSTS, permissions policy, cache headers, redirects |
| `public/og-image.png` | 1200×630 social card from official artwork |
| `public/favicon*.png`, `icon.svg`, `apple-icon.png` | Square icon set |
| `.env.example` | Documented Ads ID + 6 conversion labels + Instagram |

---

## 5. Design decisions

**Why a metadata factory rather than per-page objects.** The nine-page drift
was *possible* because pages were allowed to construct their own metadata. The
factory makes the correct thing the easy thing and the incorrect thing awkward.

**Why clamp in the factory, not the content.** Case-study prose is written for
humans and belongs on the page at full length. Clamping at the metadata
boundary keeps both concerns separate, and covers pages added later for free.

**Why no SSR/prerender migration.** The site already prerenders. Adding SSR
would have raised TTFB and cost for no crawlability benefit.

**Why no hreflang.** Single-locale (`en_IN`). Emitting hreflang for one locale
is noise.

---

## 6. Deliberately not done

- **No fake conversion labels.** Labels must come from the Ads dashboard.
  Missing labels cause the event to be *skipped*, never malformed.
- **No invented business data.** No reviews, ratings, awards, or locations
  beyond the verified registered address.
- **No www→apex DNS change.** Handled by a `has: host` redirect in
  `next.config.ts` plus edge config; DNS ownership is out of scope.
- **No fabricated performance numbers.** Measurements are in
  [VERIFICATION-REPORT.md](./VERIFICATION-REPORT.md) with method stated.
