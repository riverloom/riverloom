/**
 * Route registry — the single source of truth for every public, indexable URL.
 *
 * The sitemap, breadcrumbs, and internal-link validation all read from here so
 * a page can never be listed in the sitemap without existing, or exist without
 * being discoverable.
 */
import { pageMeta, type PageRoute } from "./site-config";
import { premiumServices } from "@/data/services";
import { solutions } from "@/data/solutions";
import { processPhases } from "@/data/processPhases";
import { detailProducts, productPath } from "./work";

export type ChangeFreq =
  | "always"
  | "hourly"
  | "daily"
  | "weekly"
  | "monthly"
  | "yearly"
  | "never";

export interface PublicRoute {
  /** Site-relative path, no trailing slash. */
  path: string;
  /** Short label for breadcrumbs / navigation. */
  label: string;
  priority: number;
  changeFrequency: ChangeFreq;
  /** Excluded from the sitemap when false (e.g. thin or duplicate content). */
  indexable: boolean;
}

/* ─── Static, always-indexable pages ─── */
const STATIC_ROUTES: PublicRoute[] = [
  { path: "/", label: "Home", priority: 1.0, changeFrequency: "weekly", indexable: true },
  { path: "/services", label: "Services", priority: 0.9, changeFrequency: "monthly", indexable: true },
  { path: "/work", label: "Work", priority: 0.9, changeFrequency: "weekly", indexable: true },
  { path: "/solutions", label: "Solutions", priority: 0.8, changeFrequency: "monthly", indexable: true },
  { path: "/about", label: "About", priority: 0.8, changeFrequency: "monthly", indexable: true },
  { path: "/process", label: "Process", priority: 0.7, changeFrequency: "monthly", indexable: true },
  { path: "/contact", label: "Contact", priority: 0.8, changeFrequency: "monthly", indexable: true },
  { path: "/careers", label: "Careers", priority: 0.5, changeFrequency: "weekly", indexable: true },
];

/* ─── Legal pages ─── */
const LEGAL_ROUTES: PublicRoute[] = [
  { path: "/privacy-policy", label: "Privacy Policy", priority: 0.3, changeFrequency: "yearly", indexable: true },
  { path: "/terms-and-conditions", label: "Terms & Conditions", priority: 0.3, changeFrequency: "yearly", indexable: true },
  { path: "/refund-policy", label: "Refund Policy", priority: 0.3, changeFrequency: "yearly", indexable: true },
  { path: "/cancellation-policy", label: "Cancellation Policy", priority: 0.3, changeFrequency: "yearly", indexable: true },
];

/**
 * Canonical service page paths.
 * Derived from the service catalogue so a new service is automatically routed.
 */
function serviceRoutes(): PublicRoute[] {
  const seen = new Set<string>();
  const routes: PublicRoute[] = [];

  for (const service of premiumServices) {
    const href = service.ctaPrimaryHref;
    if (!href || !href.startsWith("/services/") || seen.has(href)) continue;
    seen.add(href);
    routes.push({
      path: href,
      label: service.shortTitle,
      priority: 0.85,
      changeFrequency: "monthly",
      indexable: true,
    });
  }

  return routes;
}

function solutionRoutes(): PublicRoute[] {
  return Object.values(solutions).map((solution) => ({
    path: `/solutions/${solution.slug}`,
    label: solution.title,
    priority: 0.7,
    changeFrequency: "monthly" as const,
    indexable: true,
  }));
}

function processPhaseRoutes(): PublicRoute[] {
  return processPhases.map((phase) => ({
    path: `/process/${phase.id}`,
    label: phase.title,
    priority: 0.55,
    changeFrequency: "monthly" as const,
    indexable: true,
  }));
}

/**
 * Portfolio detail routes.
 *
 * Derived from `detailProducts`, which is also what `src/app/work/[slug]`
 * generates pages from. These two lists previously diverged — the sitemap
 * advertised every product while no detail route existed at all, so crawlers
 * were fed ~30 URLs that all returned 404.
 */
function workRoutes(): PublicRoute[] {
  return detailProducts.map((product) => ({
    path: productPath(product.slug),
    label: product.name,
    priority: product.featured ? 0.7 : 0.5,
    changeFrequency: "monthly" as const,
    indexable: true,
  }));
}

/* ─── Aggregated registry ─── */

export const publicRoutes: PublicRoute[] = [
  ...STATIC_ROUTES,
  ...serviceRoutes(),
  ...solutionRoutes(),
  ...processPhaseRoutes(),
  ...workRoutes(),
  ...LEGAL_ROUTES,
];

/** Routes that belong in sitemap.xml. */
export const indexableRoutes = publicRoutes.filter((route) => route.indexable);

/**
 * Development-time guard: every sitemap entry must resolve to a real page.
 * Detail routes are file-system based, so this cross-checks the route registry
 * against the directories that actually exist in `src/app`.
 */
function assertRoutesHavePages(routes: PublicRoute[]): void {
  const fs = require("node:fs") as typeof import("node:fs");
  const path = require("node:path") as typeof import("node:path");
  const appDir = path.join(process.cwd(), "src", "app");

  for (const route of routes) {
    const segments = route.path.split("/").filter(Boolean);
    if (segments.length === 0) continue;

    // Static routes map to a directory containing page.tsx; dynamic detail
    // routes map to a `[slug]` sibling directory.
    const hasStaticPage = fs.existsSync(
      path.join(appDir, ...segments, "page.tsx"),
    );
    const hasDynamicPage = segments.some((_segment, index) =>
      fs.existsSync(path.join(appDir, ...segments.slice(0, index), "[slug]", "page.tsx")),
    );

    if (!hasStaticPage && !hasDynamicPage) {
      // eslint-disable-next-line no-console
      console.warn(`[routes] Sitemap entry "${route.path}" has no matching page.`);
    }
  }
}

if (process.env.NODE_ENV !== "production") {
  assertRoutesHavePages(indexableRoutes);
}

/** Every valid public path — used by link validation and the 404 handler. */
export const publicPaths = new Set(publicRoutes.map((route) => route.path));

/** Static page metadata keys, for pages that use `buildMetadata`. */
export const staticPageRoutes = Object.keys(pageMeta) as PageRoute[];

/** Convenience: does this path resolve to a real public page? */
export function isPublicPath(path: string): boolean {
  const clean = path.replace(/\/+$/, "") || "/";
  return publicPaths.has(clean);
}
