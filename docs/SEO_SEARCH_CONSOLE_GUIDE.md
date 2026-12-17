# Search Console post-deployment guide

1. Deploy only after explicit owner authorization and passing local checks.
2. Verify live HTML, favicon MIME/status, robots and sitemap.
3. Submit https://riverloom.in/sitemap.xml in Search Console Sitemaps.
4. Inspect homepage; run Test live URL and compare canonical and rendered content.
5. Repeat for service, solution and portfolio priority pages; request indexing for useful canonical pages.
6. Export URL-level discovered/crawled-not-indexed lists and compare to route inventory; retain intentional redirects.
7. Use Validate fix where offered; monitor Pages and sitemap processing over subsequent weeks.
8. Monitor favicon, site name, non-branded queries and real lead conversions.

Before requesting indexing, confirm the live page returns 200, has the intended absolute self-canonical, is indexable, renders its main content and is present in the deployed sitemap. Prioritize the homepage, service and solution index/detail pages, About, Work, and Contact. Keep a dated record of URL Inspection results rather than repeatedly requesting the same URL.

Do not use Indexing API for these pages. Sitemap submission and requests do not guarantee indexing, rankings, favicon updates or sitelinks.

## Lead verification after deployment

Confirm RESEND_API_KEY and authorized sender configuration in hosting before release; missing configuration now correctly returns 503 rather than reporting a false success. Use Google Tag Assistant with an authorized real inquiry to verify consent state and the supplied conversion destination. Do not generate artificial leads. Confirm successful delivery and Google Ads account receipt independently.

The configured contact conversion destination is `AW-11365965699/EQsICJK7hdsZEIO_26sq`. The client emits it only after a successful contact API response and deduplicates a repeated submission ID. Consent defaults to denied until the visitor chooses; test both consent states with Tag Assistant. Do not paste the standalone page-load event snippet into the site: it would count visits as leads and duplicate the existing tag setup.
