/**
 * Shared SEO plumbing for service and solution pages.
 *
 * Every service/solution page has the same SEO contract:
 *   - a brand-suffixed, unique title
 *   - a self-referencing canonical URL
 *   - a complete Open Graph + Twitter block WITH an image
 *   - Service + BreadcrumbList + FAQPage JSON-LD
 *
 * Centralising it here means a page can no longer drift into the two failure
 * modes that previously broke this site:
 *   1. hand-assembling `openGraph`/`twitter` and silently dropping `images`
 *   2. calling a schema builder with the wrong argument shape, emitting an
 *      empty node that search engines discard
 */
import type { Metadata } from "next";
import { createMetadata } from "./metadata";
import { siteConfig } from "./site-config";
import {
  breadcrumbSchema,
  faqSchema,
  serviceSchema,
  type BreadcrumbItem,
} from "./schema";

export interface ServicePageSeo {
  /** Page title, usually already carrying the "— RiverLoom" suffix. */
  title: string;
  /**
   * Meta description; also used as the Service schema description.
   * Falls back to `metaDescription` when supplied.
   */
  description: string;
  /**
   * Optional shorter description for `<meta name="description">` only.
   *
   * A service `description` also feeds the Service schema node and can run
   * long; SERP snippets truncate near 160 characters. When omitted,
   * `description` is used for both, preserving previous behaviour.
   */
  metaDescription?: string;
  /** Site-relative path, e.g. "/services/web-development". */
  path: string;
  /** Human-readable service name for the schema node. */
  name: string;
  keywords?: readonly string[];
  /** More specific schema.org serviceType; defaults to `name`. */
  serviceType?: string;
  breadcrumbs: BreadcrumbItem[];
  faqs: readonly { q: string; a: string }[];
}

/**
 * Metadata for a service page.
 *
 * `absoluteTitle` is derived rather than passed in: the service content already
 * appends "— RiverLoom", and running that through the root title template would
 * produce "… — RiverLoom | RiverLoom".
 */
export function servicePageMetadata(seo: ServicePageSeo): Metadata {
  return createMetadata({
    title: seo.title,
    description: seo.metaDescription ?? seo.description,
    path: seo.path,
    keywords: seo.keywords,
    absoluteTitle: seo.title.includes(siteConfig.name),
  });
}

/**
 * JSON-LD graph for a service page.
 * Returned as an array so `<JsonLd data={…} />` emits one script per node.
 */
export function servicePageJsonLd(seo: ServicePageSeo) {
  const nodes: Record<string, unknown>[] = [
    serviceSchema({
      name: seo.name,
      description: seo.description,
      path: seo.path,
      serviceType: seo.serviceType,
    }),
    breadcrumbSchema(seo.breadcrumbs),
  ];

  // An FAQPage with no questions is a soft invalid node — omit it entirely.
  if (seo.faqs.length > 0) {
    nodes.push(faqSchema([...seo.faqs]));
  }

  return nodes;
}

/** Standard two-level breadcrumb trail for a service/solution detail page. */
export function detailBreadcrumbs(args: {
  sectionName: string;
  sectionPath: string;
  pageName: string;
  pagePath: string;
}): BreadcrumbItem[] {
  return [
    { name: "Home", item: "/" },
    { name: args.sectionName, item: args.sectionPath },
    { name: args.pageName, item: args.pagePath },
  ];
}
