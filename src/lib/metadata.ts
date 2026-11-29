import type { Metadata } from "next";
import { siteConfig, type PageMeta } from "./site-config";

/**
 * Absolute URL for a site path.
 * Normalises duplicate slashes and never emits a trailing slash, so that the
 * canonical form of every page is exactly one stable URL.
 */
export function absoluteUrl(path = "/"): string {
  const base = siteConfig.url.replace(/\/+$/, "");
  const clean = path.replace(/\/+$/, "");
  if (!clean.startsWith("/")) return `${base}/${clean}`;
  return clean === "" ? base : `${base}${clean}`;
}

/** Back-compat alias used across existing page files. */
export const canonicalUrl = absoluteUrl;

const OG_IMAGE_WIDTH = 1200;
const OG_IMAGE_HEIGHT = 630;

/**
 * Maximum useful `<meta name="description">` length before Google truncates
 * the snippet (~160 characters at desktop width).
 */
const META_DESCRIPTION_MAX = 160;

/**
 * Clamp a description to SERP length on a word boundary.
 *
 * Long-form content (case studies, service copy) is written for humans and can
 * run well past 160 characters. Truncating here keeps the visible snippet
 * complete-sentence-ish instead of cutting mid-word, while leaving the on-page
 * copy untouched. Descriptions already within budget are returned unchanged.
 */
export function clampDescription(text: string, max = META_DESCRIPTION_MAX): string {
  const collapsed = text.replace(/\s+/g, " ").trim();
  if (collapsed.length <= max) return collapsed;

  const clipped = collapsed.slice(0, max - 1);
  const lastSpace = clipped.lastIndexOf(" ");
  // Only fall back to a hard cut when there is no usable word boundary.
  const body = lastSpace > max * 0.6 ? clipped.slice(0, lastSpace) : clipped;
  return `${body.replace(/[,;:.\-—]$/, "")}…`;
}

/** Resolve the social card for a page (absolute HTTPS URL + required metadata). */
function socialImage(path?: string) {
  return {
    url: absoluteUrl(path ?? siteConfig.socialPreview),
    width: OG_IMAGE_WIDTH,
    height: OG_IMAGE_HEIGHT,
    alt: `${siteConfig.name} — ${siteConfig.tagline}`,
    type: "image/png" as const,
  };
}

export interface BuildMetadataInput {
  /** Page title without the brand suffix (the root template adds it). */
  title: string;
  description: string;
  /** Site-relative path, e.g. "/services/web-development". */
  path: string;
  keywords?: readonly string[];
  ogType?: "website" | "article";
  ogTitle?: string;
  ogDescription?: string;
  /** Site-relative social image override. */
  ogImage?: string;
  /** Set to true for pages that must be excluded from the index. */
  noIndex?: boolean;
  /** Omit the "| RiverLoom" suffix when the title already carries the brand. */
  absoluteTitle?: boolean;
}

/**
 * Single, centralised metadata factory.
 *
 * Guarantees every page emits:
 *  - a self-referencing canonical URL
 *  - a complete Open Graph block (including image dimensions)
 *  - a complete Twitter card block (including image)
 *
 * Pages must never hand-assemble `openGraph`/`twitter` objects — doing so
 * silently drops `images` and breaks link previews.
 */
export function createMetadata(input: BuildMetadataInput): Metadata {
  const url = absoluteUrl(input.path);
  const image = socialImage(input.ogImage);
  const ogTitle = input.ogTitle ?? input.title;
  const description = clampDescription(input.description);
  const ogDescription = input.ogDescription ?? description;

  return {
    /* ─── Core ─── */
    title: input.absoluteTitle ? { absolute: input.title } : input.title,
    description,
    ...(input.keywords ? { keywords: [...input.keywords] } : {}),
    applicationName: siteConfig.applicationName,
    authors: [{ name: siteConfig.name, url: siteConfig.url }],
    creator: siteConfig.creator,
    publisher: siteConfig.publisher,
    category: "Technology",

    /* ─── Canonical ─── */
    metadataBase: new URL(siteConfig.url),
    alternates: {
      canonical: url,
    },

    /* ─── Robots ─── */
    robots: input.noIndex
      ? { index: false, follow: true }
      : {
          index: true,
          follow: true,
          "max-snippet": -1,
          "max-image-preview": "large",
          "max-video-preview": -1,
        },

    /* ─── Open Graph ─── */
    openGraph: {
      type: input.ogType ?? "website",
      title: ogTitle,
      description: ogDescription,
      url,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      images: [image],
    },

    /* ─── Twitter / X ─── */
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      images: [image.url],
      // Only attribute the card when a verified handle is configured;
      // an empty `site` renders an invalid tag and mis-credits the post.
      ...(siteConfig.twitterHandle
        ? { site: siteConfig.twitterHandle, creator: siteConfig.twitterHandle }
        : {}),
    },

    /* ─── Icons ─── */
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "48x48" },
        { url: "/icon.svg", type: "image/svg+xml" },
        { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
        { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      ],
      shortcut: [{ url: "/favicon.ico" }],
      apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    },

    /* ─── Manifest ─── */
    manifest: "/manifest.webmanifest",

    /* ─── Verification ─── */
    ...(siteConfig.verification.google || siteConfig.verification.yandex
      ? {
          verification: {
            ...(siteConfig.verification.google
              ? { google: siteConfig.verification.google }
              : {}),
            ...(siteConfig.verification.yandex
              ? { yandex: siteConfig.verification.yandex }
              : {}),
            ...(siteConfig.verification.bing
              ? { other: { "msvalidate.01": siteConfig.verification.bing } }
              : {}),
          },
        }
      : {}),

    referrer: "strict-origin-when-cross-origin",

    formatDetection: {
      telephone: false,
      email: false,
      address: false,
    },
  };
}

/**
 * Build metadata from the static `pageMeta` map.
 * Kept for the existing static routes so page files stay one line.
 */
export function buildMetadata(pageMeta: PageMeta, path: string): Metadata {
  return createMetadata({
    title: pageMeta.title,
    description: pageMeta.description,
    path,
    keywords: pageMeta.keywords,
    ogType: pageMeta.ogType,
    ogTitle: pageMeta.ogTitle,
    ogDescription: pageMeta.ogDescription,
    ogImage: pageMeta.ogImage,
    noIndex: pageMeta.robots ? !pageMeta.robots.includes("index") : false,
    absoluteTitle: pageMeta.title.includes(siteConfig.name),
  });
}
