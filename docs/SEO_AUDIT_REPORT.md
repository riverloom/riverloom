# SEO audit

Baseline supplied by owner: 40 known URLs, 3 indexed, 34 discovered-not-indexed, 2 crawled-not-indexed, 1 redirect; 951 impressions and 16 clicks. URL-level exports were not supplied, so individual Google exclusion causes cannot be assigned.

Confirmed: Next.js 16 App Router; 39 public sitemap routes; production favicon PNG returns 200 with image/png; Hostinger hcdn headers. Production audit found duplicate portfolio descriptions and an orphan Solutions index. Existing metadata, server-rendered content and JSON-LD were present. JSON parsing does not constitute Google rich-result validation.

Local corrections: conversion label, noindex parsing, obsolete keywords, inaccurate sitemap dates, duplicate portfolio description and Solutions linking. Google favicon root cause remains unproven; missing favicon file is ruled out for the live 96px URL.

## Favicon evidence update

Visually inspected the repository 96px favicon and reviewed [Google's current favicon requirements](https://developers.google.com/search/docs/appearance/favicon-in-search). The image is nonempty, square and recognizable. A valid accessible asset alone does not prove homepage discovery or Google's selection. Google processing remains external; no Search appearance change is claimed.

## Confirmed production discovery

Live homepage contains ICO/SVG/96px/48px and Apple icon links; OG site name RiverLoom; exactly one WebSite and Organization in the inspected graph with stable identifiers. Robots permits homepage and favicon crawling. Evidence: ../reports/production-brand-discovery.json. This does not prove Googlebot access from Google infrastructure or guarantee Google selection.

## Final local reconciliation (2026-12-18)

Local release audit now passes all 39 eligible route-registry URLs and reports zero failures. Confirmed implementation defects repaired locally: duplicated portfolio descriptions, missing internal link to the Solutions index, incomplete/incorrect robots detection in the audit, unverified sitemap `lastmod` dates, and invalid conversion label/configuration. The contact conversion event is now verified at the successful API boundary with the supplied exact Google Ads destination; no event fires on page load or failed submission. Favicon root cause for Google's globe display remains **unconfirmed** because the live icon asset is valid and Google-side selection/recrawl cannot be observed from this repository.

Classification: the 39 configured public routes are indexable canonical routes and appear in the generated sitemap; admin/API endpoints and the four legacy aliases remain outside the sitemap (legacy paths redirect permanently). The local audit also verifies a non-existent path returns 404, icon/assets resolve, and `robots.txt` declares the sitemap. This registry comparison does not replace the unavailable URL-level Search Console export, and no inference is made that all 40 URLs in the owner's baseline should be indexed.
