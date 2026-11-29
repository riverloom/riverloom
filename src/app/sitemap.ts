import type { MetadataRoute } from "next";
import { indexableRoutes } from "@/lib/routes";
import { absoluteUrl } from "@/lib/metadata";

/**
 * Build timestamp used as `lastModified`.
 *
 * Next.js evaluates this module once at build time, so the value reflects the
 * deployment that produced the sitemap — an honest signal of when the page
 * content last changed. It is intentionally NOT `new Date()` inside the request
 * handler, which would claim every page changed on every crawl.
 */
const BUILD_TIME = new Date();

export default function sitemap(): MetadataRoute.Sitemap {
  return indexableRoutes.map((route) => ({
    url: absoluteUrl(route.path),
    lastModified: BUILD_TIME,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
