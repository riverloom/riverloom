# Google Ads Setup

**Destination ID:** `AW-11365965699`
**Implemented in:** `src/components/seo/GoogleTag.tsx`, `src/lib/analytics.ts`, `src/lib/consent.ts`

---

## 1. Global Site Tag — installed and verified

Mounted once in the root layout, so it is present on every route including
client-side navigations.

The implementation uses `gtag/js` (never `gtm.js`) and issues the Ads config
call in the same inline bootstrap:

```js
window.dataLayer = window.dataLayer || [];
function gtag(){ dataLayer.push(arguments); }
gtag('js', new Date());
gtag('consent', 'default', { … });   // Consent Mode v2, before config
gtag('set', 'url_passthrough', true);
gtag('set', 'ads_data_redaction', state.ad_storage === 'denied');
gtag('config', 'AW-11365965699');
```

**Ordering is deliberate and verified.** Consent Mode defaults must be pushed
*before* the config call, otherwise the first hits are sent unconsented and
cannot be retroactively redacted. Measured positions within the inline
bootstrap script: `dataLayer` 76 → `gtag('js'` 200 → `consent('default')` 715
→ `config('AW-…')` 916 — strictly increasing.

### Verification evidence (raw server HTML, not rendered DOM)

| Check | Result |
|---|---|
| `gtag/js?id=AW-11365965699` present | PASS |
| `gtag('config', 'AW-11365965699')` present | PASS |
| `gtm.js` present (wrong endpoint) | PASS (absent) |
| `AW-11365965699` occurrences | 2 (loader + config) |
| `<link rel="preload" as="script">` for gtag | PASS |
| `dataLayer` initialised before use | PASS |

**Confidence boundary:** this proves the tag is *installed and correctly
configured in the served HTML*. It does not prove network delivery to Google,
because that requires a browser with outbound access to `googletagmanager.com`.
Confirm with **Google Tag Assistant** on the deployed site.

---

## 2. Conversion tracking architecture

### Separation of concerns

| Tier | Mechanism | Examples |
|---|---|---|
| **Lead conversions** | `gtag('event','conversion',{send_to})` | contact form, consultation booking, quote request |
| **Engagement signals** | `gtag('event','<name>')` — never counted as leads | `tel:` clicks, `mailto:` clicks, WhatsApp, social |

Engagement clicks are **deliberately not** conversion events. Counting a `tel:`
tap as the same conversion as a submitted enquiry inflates conversion counts
and teaches Smart Bidding to chase low-value behaviour.

### Where conversions fire

Verified call sites — all fire **only after** the backend confirms success:

| Form | Component | Action | Line |
|---|---|---|---|
| Contact page | `ContactPageClient.tsx` | `contactForm` | 67 |
| Service quote form | `ServicePageClient.tsx` | `quoteRequest` | 103 |
| Process phase form | `PhaseDetailClient.tsx` | `contactForm` | 1348 |
| Solution consultation | `SolutionContactForm.tsx` | `consultationBooking` | 72 |

Each is placed after `if (!res.ok) { setStatus("error"); return; }`, so a
failed submission cannot produce a conversion.

### Guard rails

- **Dedupe** — `sessionStorage["rl_conv_fired"]` keyed `action:slug`. A refresh
  or double-submit cannot double-count.
- **No PII** — the event payload is only `send_to`. Names, emails, phone
  numbers and message bodies are never passed to `gtag`.
- **Never throws** — `trackConversion` returns `false` on failure and is
  wrapped in `try/catch`; analytics can never break a form.
- **Missing label** — the event is **skipped entirely**. This is critical: a
  blank label would otherwise produce `send_to: "AW-11365965699/"`, which
  Google rejects or misattributes.

---

## 3. REQUIRED MANUAL ACTION — conversion labels

No conversion labels were present in the repository, and they **cannot be
invented** — each is issued by the Google Ads dashboard per conversion action.
Until they are supplied, the infrastructure is complete but no conversion
event dispatches (by design, failing safe).

### Procedure

1. Sign in to **Google Ads** → account for `AW-11365965699`.
2. Go to **Goals → Conversions → Summary**.
3. **+ New conversion action → Website**.
4. Create each action below, one at a time.
5. After saving, open the action → **Tag setup** → **Use Google tag** → copy
   the value after the slash in `send_to`.
   For `send_to: 'AW-11365965699/AbC-D_efG'`, the label is `AbC-D_efG`.
6. Set the env var in Vercel (**Settings → Environment Variables**), redeploy.

| Conversion action to create | Env var | Fires from |
|---|---|---|
| Contact form submission | `NEXT_PUBLIC_GADS_LABEL_CONTACT` | `/contact`, `/process/*` |
| Consultation booking | `NEXT_PUBLIC_GADS_LABEL_BOOKING` | `/solutions/*` |
| Quote request | `NEXT_PUBLIC_GADS_LABEL_QUOTE` | `/services/*` |
| Phone call click | `NEXT_PUBLIC_GADS_LABEL_PHONE` | engagement tier |
| Email click | `NEXT_PUBLIC_GADS_LABEL_EMAIL` | engagement tier |
| WhatsApp click | `NEXT_PUBLIC_GADS_LABEL_WHATSAPP` | engagement tier |

**Recommended:** set the three lead actions to **Primary** ("Count: One") and
the three click actions to **Secondary**, so bidding optimises on real
enquiries.

### Recommended settings per action

- **Count:** One (not Every) — a client does not submit the same enquiry twice.
- **Click-through window:** 30 days (default) for lead forms.
- **Value:** leave unset unless you track deal value; a fabricated default
  value corrupts Smart Bidding.
- **Attribution:** Data-driven.

`NEXT_PUBLIC_GADS_LABEL_*` are **not secrets** — they are public tag
identifiers that ship in client JS by design. They live in env so they can
change without a code edit.

---

## 4. Enhanced conversions — not enabled

Deliberately **off**. Enhanced conversions transmit hashed first-party data
(email/phone) to Google and require:

- an explicit lawful basis under your privacy policy,
- the user having consented to ad personalisation,
- enabling the feature in the Ads UI as well as in code.

Enabling it silently would both violate the consent model implemented here and
contradict the guarantee that no PII enters analytics events. If RiverLoom
wants it later, it must be a deliberate, documented decision — not a default.

---

## 5. Consent Mode v2

Implemented to satisfy Google's EEA requirements and to keep measurement
honest elsewhere.

- **Default:** all four signals `denied` (`ad_storage`, `ad_user_data`,
  `ad_personalization`, `analytics_storage`).
- **UI:** `ConsentBanner` writes `localStorage["rl_consent"]`.
- **Update:** `applyConsent()` pushes `gtag('consent','update', …)`.
- **Restore:** `ConsentRestore` re-applies a stored decision on load, so a
  returning visitor is not re-prompted and does not lose their choice.
- **Redaction:** `ads_data_redaction` is true while `ad_storage` is denied.

With consent denied, Google receives **cookieless pings** — aggregate and
unattributed. That is expected and correct, not a tracking failure.

---

## 6. Content Security Policy compatibility

The CSP in `next.config.ts` allows exactly the Google endpoints the tag uses:

```
script-src … https://www.googletagmanager.com
connect-src … googletagmanager.com, google-analytics.com,
              googleadservices.com, googleads.g.doubleclick.net,
              pagead2.googlesyndication.com, www.google.com
frame-src … googletagmanager.com, www.google.com,
            td.doubleclick.net, bid.g.doubleclick.net
```

`'unsafe-inline'` is required because the Consent Mode bootstrap **must** run
before any third-party script; moving it to an external file would push consent
defaults after the tag loads, defeating the purpose. `'unsafe-eval'` is
required by the Three.js WebGL shaders in the hero scene.

**Trade-off acknowledged:** this is a permissive script policy. Tightening it
requires nonce-based CSP across the whole app — worth doing, but it would break
the hero scene and the consent ordering if rushed.

`frame-ancestors 'self'` provides clickjacking protection.

---

## 7. What still needs a human

1. **Create the six conversion actions** and paste the labels (§3).
2. **Redeploy** so the new env vars are baked into the client bundle.
3. **Verify with Google Tag Assistant** on the live site.
4. Make one **genuine** test enquiry, then confirm the conversion appears in
   Google Ads → Conversions → *Recent conversions* (allow up to 24h).
   Do not use fake submissions — they permanently pollute conversion data.
