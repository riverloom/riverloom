# Search Console & Google Business Profile Setup

Everything in this document requires a **human with account access**. No claim
is made here that any of it has been completed — it has not.

---

## 0. Verification token — already wired

`src/app/layout.tsx` emits the `google-site-verification` meta tag when
`NEXT_PUBLIC_GOOGLE_VERIFICATION` is set, and `.env.example` currently carries
a token:

```
NEXT_PUBLIC_GOOGLE_VERIFICATION=qababIyxv1o2uzQtcjdNiYtZQ8FBgjPQbEVANFgX6b4
```

⚠️ **Verify this token belongs to the `riverloom.in` property.** If it was
copied from a different property, verification will silently fail. The tag
being present in HTML does not mean the property is verified.

---

## 1. Confirm the property type

Use a **Domain property**, not a URL-prefix property.

| Property type | Covers | Verification |
|---|---|---|
| **Domain** (recommended) | `http`, `https`, `www`, `non-www`, all subdomains | DNS TXT record |
| URL-prefix | Only the exact prefix | Meta tag / HTML file |

Only a Domain property shows the full picture — including whether
`www.riverloom.in` and `http://` variants are being treated as separate sites.

1. [search.google.com/search-console](https://search.google.com/search-console)
2. Property selector → **Add property** → **Domain**
3. Enter `riverloom.in` (no protocol, no `www`)
4. Add the TXT record at the DNS provider, then **Verify**

The meta-tag token above is a useful **supplement** (add a URL-prefix property
too), but DNS is what actually secures the domain.

---

## 2. Submit the sitemap

1. Left nav → **Indexing → Sitemaps**
2. Enter `sitemap.xml`
3. **Submit**

Expected: status *Success*, **39** discovered URLs. Status may show
"Couldn't fetch" for the first few hours — that is normal, not a failure.

**Re-submit after deploying this audit**, because the previous sitemap
canonicalised four `/process/*` URLs to the homepage.

---

## 3. Diagnose why pages aren't indexed

Work through **Indexing → Pages** and classify every exclusion. The four
groups that matter:

### "Duplicate, Google chose different canonical than user"

**This was the single biggest issue.** Four `/process/*` pages emitted
`canonical: https://riverloom.in` — inheriting the root layout's canonical
because Next.js *merges* metadata down the tree. Google obeyed and dropped
them. Fixed in `src/app/process/[phase]/page.tsx` (now calls `createMetadata`).

After deploy, use **URL Inspection → Test Live URL** on each `/process/*` page
and confirm the reported canonical now matches the page URL. Then
**Request Indexing**.

### "Crawled — currently not indexed"

Google fetched the page and judged it not worth indexing. Usually thin content
or near-duplicate. Applies most to the case-study pages. Fix by adding genuine
outcome detail (problem → constraint → decision → measurable result), not by
padding word count.

### "Discovered — currently not indexed"

Google knows the URL but hasn't spent crawl budget on it. Common for a
low-authority domain. Improves with internal links and time — not with
"Request Indexing" alone.

### "Excluded by noindex tag"

Check that this contains **only** intentional exclusions. Any public marketing
page here is a bug — inspect the page's `name="robots"` tag.

---

## 4. URL Inspection → Request Indexing

After deploying, submit these in priority order (**~10 per day** is the practical
limit):

1. `https://riverloom.in/`
2. `https://riverloom.in/services`
3. `https://riverloom.in/contact`
4. `https://riverloom.in/work`
5. `https://riverloom.in/services/ai-solutions`
6. `https://riverloom.in/services/custom-software`
7. `https://riverloom.in/process/discovery`  ← previously mis-canonicalised
8. `https://riverloom.in/process/strategy`
9. `https://riverloom.in/process/development`
10. `https://riverloom.in/process/launch`

For each: paste URL → **Test Live URL** → confirm *Page is available to be
indexed* → **Request Indexing**.

**Honesty about timelines:** requests enter a queue. Indexing can take days to
weeks and is never guaranteed. Requesting indexing does not create a ranking.

---

## 5. Confirm the favicon is crawlable

Inspect directly:

```
https://riverloom.in/favicon.ico
https://riverloom.in/favicon-48x48.png
```

Both must return **200** with the correct `image/*` content type. Verified
locally; re-verify on production after deploy.

The favicon in search results appears only after Google recrawls the homepage
**and** processes the icon — expect 1–4 weeks, sometimes longer. There is no
submission mechanism for it.

---

## 6. Review the other reports

| Report | What to look for |
|---|---|
| **Experience → Core Web Vitals** | Real-user LCP/INP/CLS. Distinguish field data from lab data. |
| **Security & Manual Actions** | Must be empty. Any entry is urgent. |
| **HTTPS** | Must show no non-HTTPS URLs. |
| **Performance → Search results** | Queries, impressions, CTR, average position. Baseline **before** the fix so improvement is measurable. |
| **Settings → Crawl stats** | Host status, response codes, file-type breakdown, crawl purpose. |

Take a **screenshot of Search results (last 3 months)** now as the baseline.

---

## 7. Google Business Profile (highest-ROI local action)

Eligible: a real service business at a verified address. RiverLoom has one.

1. [business.google.com](https://business.google.com) → **Add business**
2. Name: **RiverLoom Studio Private Limited** (exactly as registered — no
   keyword stuffing, it triggers suspension)
3. Category: *Software company* (primary); add *Website designer*, *Mobile app
   developer* as secondary
4. Address: `D-314, 2nd Floor, Lajpat Nagar, Sahibabad, Ghaziabad, Uttar
   Pradesh 201007` — **character-for-character identical** to the website
5. Phone: `+91 70073 29693` — identical to the site
6. Website: `https://riverloom.in`
7. Verification: postcard, phone, or video (varies by region)
8. After verification: add real photos, a description, services, and the
   Instagram + LinkedIn links

**NAP consistency is the whole game.** If the profile address differs from the
website address by even a suite number, local ranking suffers. Both read from
one source in the codebase.

**Do not** add service-area locations you don't operate from, and do not
create a second listing for the same address.

---

## 8. Ordered checklist

**Day 0 — deploy**
- [ ] Deploy this audit
- [ ] Confirm `robots.txt` and `sitemap.xml` load in production
- [ ] Confirm `/favicon.ico` and `/og-image.png` return 200

**Day 0 — Search Console**
- [ ] Verify the token belongs to `riverloom.in`
- [ ] Create/confirm the **Domain** property via DNS
- [ ] Resubmit `sitemap.xml`
- [ ] Request indexing for the 10 priority URLs

**Day 0 — social preview caches**
- [ ] Facebook Sharing Debugger → *Scrape Again*
- [ ] LinkedIn Post Inspector → refresh
- [ ] Telegram `@WebpageBot`

**Week 1**
- [ ] Review Pages report; classify each exclusion
- [ ] Confirm `/process/*` canonicals are now self-referencing
- [ ] Create Google Business Profile; begin verification
- [ ] Run rich-results test on `/`, `/services/ai-solutions`, `/contact`

**Week 2–4**
- [ ] Check favicon in search results (may lag)
- [ ] Check Page Indexing count has increased
- [ ] Compare Search results against the Day-0 baseline

**Ongoing**
- [ ] Monthly: crawl stats, CWV, new exclusions
- [ ] Quarterly: content refresh on `/work/*`, internal-link audit
