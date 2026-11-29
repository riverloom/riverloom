/**
 * JSON-LD structured data generators.
 *
 * Every generator returns a plain object. Serialize with `JSON.stringify` inside
 * a `<script type="application/ld+json">` tag (see `src/components/seo/JsonLd.tsx`).
 *
 * Rules enforced here:
 *  - Only verified business facts from `siteConfig` are used.
 *  - No fabricated ratings, reviews, awards, or certifications.
 *  - `@context` is applied once at the top level by the renderer, never repeated
 *    inside nested nodes.
 */
import { siteConfig } from "./site-config";
import { absoluteUrl } from "./metadata";

export interface BreadcrumbItem {
  name: string;
  /** Site-relative path or absolute URL. */
  item: string;
}

const ORG_ID = `${siteConfig.url}/#organization`;
const WEBSITE_ID = `${siteConfig.url}/#website`;

/** Postal address node built from the single verified address record. */
function postalAddress() {
  return {
    "@type": "PostalAddress",
    streetAddress: siteConfig.address.streetAddress,
    addressLocality: siteConfig.address.addressLocality,
    addressRegion: siteConfig.address.addressRegion,
    postalCode: siteConfig.address.postalCode,
    addressCountry: siteConfig.address.addressCountry,
  };
}

/** Countries RiverLoom genuinely serves. */
const AREA_SERVED = [
  { "@type": "Country", name: "India" },
  { "@type": "Country", name: "United States" },
  { "@type": "Country", name: "United Kingdom" },
  { "@type": "Country", name: "Canada" },
  { "@type": "Country", name: "Australia" },
  { "@type": "Country", name: "United Arab Emirates" },
];

/* ─── Organization ─── */

export function organizationSchema() {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: siteConfig.name,
    legalName: siteConfig.legalName,
    alternateName: siteConfig.shortName,
    description: siteConfig.description,
    url: siteConfig.url,
    /**
     * Square logo, as required for Organization markup.
     * Google expects a crawlable, square image; the 356×344 lockup is used
     * elsewhere on-page only.
     */
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl(siteConfig.logoSquare),
      width: 512,
      height: 512,
    },
    image: absoluteUrl(siteConfig.socialPreview),
    email: siteConfig.email,
    telephone: siteConfig.phoneE164,
    address: postalAddress(),
    foundingDate: `${siteConfig.foundingYear}`,
    sameAs: [...siteConfig.sameAs],
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: siteConfig.phoneE164,
        contactType: "sales",
        email: siteConfig.email,
        areaServed: ["IN", "US", "GB", "CA", "AU", "AE"],
        availableLanguage: ["English", "Hindi"],
      },
    ],
    knowsAbout: [
      "Artificial Intelligence",
      "Custom Software Development",
      "SaaS Platform Development",
      "Mobile Application Development",
      "Web Development",
      "Cloud Engineering",
      "DevOps",
      "Enterprise Software",
      "Digital Transformation",
    ],
  };
}

/* ─── WebSite ─── */

export function websiteSchema() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: siteConfig.name,
    alternateName: siteConfig.shortName,
    description: siteConfig.description,
    url: siteConfig.url,
    publisher: { "@id": ORG_ID },
    inLanguage: "en",
  };
}

/* ─── ProfessionalService (local SEO) ─── */

export function professionalServiceSchema() {
  return {
    "@type": "ProfessionalService",
    "@id": `${siteConfig.url}/#service-area`,
    name: siteConfig.name,
    description:
      "Software engineering studio delivering AI systems, custom software, SaaS platforms, web and mobile applications, and cloud infrastructure.",
    url: siteConfig.url,
    image: absoluteUrl(siteConfig.socialPreview),
    logo: absoluteUrl(siteConfig.logoSquare),
    telephone: siteConfig.phoneE164,
    email: siteConfig.email,
    address: postalAddress(),
    areaServed: AREA_SERVED,
    parentOrganization: { "@id": ORG_ID },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "09:00",
        closes: "18:00",
      },
    ],
    sameAs: [...siteConfig.sameAs],
  };
}

/* ─── WebPage (+ optional breadcrumb) ─── */

export function webPageSchema(args: {
  name: string;
  description: string;
  path: string;
  type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";
  breadcrumbs?: BreadcrumbItem[];
}) {
  return {
    "@type": args.type ?? "WebPage",
    name: args.name,
    description: args.description,
    url: absoluteUrl(args.path),
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORG_ID },
    inLanguage: "en",
    ...(args.breadcrumbs
      ? { breadcrumb: breadcrumbSchema(args.breadcrumbs) }
      : {}),
  };
}

/* ─── BreadcrumbList ─── */

export function breadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.item.startsWith("http") ? item.item : absoluteUrl(item.item),
    })),
  };
}

/* ─── Service ─── */

export function serviceSchema(args: {
  name: string;
  description: string;
  path: string;
  serviceType?: string;
}) {
  return {
    "@type": "Service",
    name: args.name,
    description: args.description,
    serviceType: args.serviceType ?? args.name,
    url: absoluteUrl(args.path),
    provider: { "@id": ORG_ID },
    areaServed: AREA_SERVED.map((area) => area.name),
    audience: {
      "@type": "BusinessAudience",
      audienceType: "Startups and enterprises",
    },
  };
}

/* ─── FAQPage ─── */

export function faqSchema(faqs: { q: string; a: string }[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };
}

/* ─── CreativeWork (portfolio / project detail pages) ─── */

export function creativeWorkSchema(args: {
  name: string;
  description: string;
  path: string;
  image?: string;
  genre?: string;
  externalUrl?: string;
}) {
  return {
    "@type": "CreativeWork",
    name: args.name,
    description: args.description,
    url: absoluteUrl(args.path),
    creator: { "@id": ORG_ID },
    ...(args.image ? { image: absoluteUrl(args.image) } : {}),
    ...(args.genre ? { genre: args.genre } : {}),
    ...(args.externalUrl ? { sameAs: [args.externalUrl] } : {}),
  };
}

/* ─── Site-wide graph ─── */

/**
 * The site-wide graph emitted once in the root layout.
 * Organization / WebSite / ProfessionalService are linked by stable `@id`s so
 * search engines merge them into one entity rather than three unrelated nodes.
 */
export function siteGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationSchema(),
      websiteSchema(),
      professionalServiceSchema(),
    ],
  };
}

export const schemaIds = {
  organization: ORG_ID,
  website: WEBSITE_ID,
} as const;
