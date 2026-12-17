import type { MetadataRoute } from "next";
import { indexableRoutes } from "@/lib/routes";
import { absoluteUrl } from "@/lib/metadata";

// Omit lastModified until meaningful per-page content dates are available.
export default function sitemap(): MetadataRoute.Sitemap {
  return indexableRoutes.map((route) => ({ url: absoluteUrl(route.path) }));
}
