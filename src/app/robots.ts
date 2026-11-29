import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";

/**
 * robots.txt
 *
 * `/_next/` was previously disallowed — that blocked Googlebot from fetching the
 * CSS and JS bundles that render every page, which directly harmed rendering and
 * indexing. Next.js already serves nothing sensitive under `/_next/`, so it must
 * stay crawlable.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          // Non-existent admin areas listed defensively; harmless if absent.
          "/admin/",
          "/dashboard/",
        ],
      },
      {
        // Social crawlers must be able to read images and OG tags.
        userAgent: [
          "facebookexternalhit",
          "Twitterbot",
          "LinkedInBot",
          "WhatsApp",
          "TelegramBot",
          "Slackbot",
          "Pinterestbot",
        ],
        allow: "/",
      },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
