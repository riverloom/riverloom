/**
 * Site-wide configuration constants.
 * Everything SEO-related lives here so there is exactly one source of truth.
 */
export const siteConfig = {
  /** Canonical production origin — never include a trailing slash. */
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://riverloom.in").replace(/\/+$/, ""),
  name: "RiverLoom",
  shortName: "RiverLoom",
  legalName: "RiverLoom Studio Private Limited",
  tagline: "Premium Software Engineering Studio",
  description:
    "An elite software engineering studio. We architect, design, and engineer world-class AI systems, platforms, and digital products for ambitious companies worldwide.",
  keywords: [
    "software engineering",
    "AI development",
    "premium engineering studio",
    "platform engineering",
    "digital products",
    "mobile development",
    "SaaS development",
    "custom software",
    "web development",
    "cloud DevOps",
    "India software company",
  ],

  /* ─── Contact ─── */
  email: process.env.NEXT_PUBLIC_EMAIL || "contact@riverloom.in",
  /** Human readable phone */
  phone: process.env.NEXT_PUBLIC_PHONE || "+91 70073 29693",
  /** E.164 phone, for tel: links and schema.org */
  phoneE164: process.env.NEXT_PUBLIC_PHONE_E164 || "+917007329693",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || "+91 70073 29693",
  whatsappE164: process.env.NEXT_PUBLIC_WHATSAPP_E164 || "+917007329693",

  /* ─── Verified postal address (single source of truth) ─── */
  address: {
    streetAddress: "D-314, 2nd Floor, Lajpat Nagar, Sahibabad",
    addressLocality: "Ghaziabad",
    addressRegion: "Uttar Pradesh",
    postalCode: "201007",
    addressCountry: "IN",
  },
  /** Single-line rendering of the address for UI copy */
  addressLine:
    "D-314, 2F Lajpat Nagar, Sahibabad, Ghaziabad, Uttar Pradesh 201007, India",

  /* ─── Social (verified profiles only) ─── */
  social: {
    linkedin:
      process.env.NEXT_PUBLIC_LINKEDIN ||
      "https://www.linkedin.com/company/riverloomstudioprivatelimited/",
    instagram:
      process.env.NEXT_PUBLIC_INSTAGRAM || "https://www.instagram.com/riverloom.in/",
  },
  /**
   * X/Twitter handle. RiverLoom has no verified X account on record, so this
   * is opt-in via environment and omitted from metadata when unset — claiming
   * an unowned handle would point Twitter cards at someone else's profile.
   */
  twitterHandle: process.env.NEXT_PUBLIC_TWITTER_HANDLE || "",
  creator: "RiverLoom",
  publisher: "RiverLoom",
  applicationName: "RiverLoom",

  /* ─── Locale ─── */
  locale: "en_IN",
  defaultLanguage: "en",
  themeColor: "#081C15",
  backgroundColor: "#F8F6F1",

  /* ─── Brand assets (absolute paths under /public) ─── */
  /** Full brand mark (356×344 lockup). Used for on-page imagery. */
  logo: "/assets/logos/logo.png",
  /**
   * Square 512×512 brand icon.
   * Google's logo guidelines require a square, crawlable image — the 356×344
   * mark is nearly square but not square, so structured data points here.
   */
  logoSquare: "/web-app-manifest-512x512.png",
  /** 1200×630 social share card */
  socialPreview: "/og-image.png",

  /* ─── Organization ─── */
  foundingYear: 2021,
  sameAs: [
    process.env.NEXT_PUBLIC_LINKEDIN ||
      "https://www.linkedin.com/company/riverloomstudioprivatelimited/",
    process.env.NEXT_PUBLIC_INSTAGRAM || "https://www.instagram.com/riverloom.in/",
  ].filter(Boolean),

  /* ─── Verification — set via environment variables ─── */
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || "",
    bing: process.env.NEXT_PUBLIC_BING_VERIFICATION || "",
    yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION || "",
  },
} as const;

/**
 * Google Ads / measurement configuration.
 *
 * `AW-11365965699` is the RiverLoom Google Ads conversion destination.
 * Conversion labels are issued per-action by the Google Ads dashboard and
 * must be supplied via environment variables — they are never invented here.
 * When a label is missing the corresponding event is skipped (and logged in
 * development only), so no malformed tracking request is ever sent.
 */
export const googleAdsConfig = {
  /** Google Ads destination ID */
  adsId: process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "AW-11365965699",
  /** Optional GA4 property — shares the single gtag.js loader */
  ga4Id: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "",
  /** Microsoft Clarity project */
  clarityId: process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID || "",
  /** Conversion labels — obtain from Google Ads → Goals → Conversions → Tag setup */
  conversionLabels: {
    contactForm: process.env.NEXT_PUBLIC_GADS_LABEL_CONTACT || "EQsICJK7hdsZEIO_26sq",
    consultationBooking: process.env.NEXT_PUBLIC_GADS_LABEL_BOOKING || "",
    quoteRequest: process.env.NEXT_PUBLIC_GADS_LABEL_QUOTE || "",
    phoneClick: process.env.NEXT_PUBLIC_GADS_LABEL_PHONE || "",
    emailClick: process.env.NEXT_PUBLIC_GADS_LABEL_EMAIL || "",
    whatsappClick: process.env.NEXT_PUBLIC_GADS_LABEL_WHATSAPP || "",
  },
} as const;

export type ConversionAction = keyof typeof googleAdsConfig.conversionLabels;

export type PageRoute =
  | "/"
  | "/services"
  | "/work"
  | "/solutions"
  | "/about"
  | "/contact"
  | "/process"
  | "/privacy-policy"
  | "/terms-and-conditions"
  | "/refund-policy"
  | "/cancellation-policy"
  | "/careers";

/** Static route metadata (non-dynamic pages). Dynamic pages extend this at render time. */
export interface PageMeta {
  title: string;
  description: string;
  ogTitle?: string;
  ogDescription?: string;
  keywords?: readonly string[];
  /** category for OG type article vs website */
  ogType?: "website" | "article";
  /** robots override */
  robots?: string;
  /** Optional per-page social image (absolute path under /public) */
  ogImage?: string;
}

const BRAND_SUFFIX = "RiverLoom";

export const pageMeta: Record<PageRoute, PageMeta> = {
  "/": {
    title: "RiverLoom — AI & Custom Software Development Company in India",
    description:
      "RiverLoom is a software engineering studio in Ghaziabad, India building AI systems, custom software, SaaS platforms, and web apps for ambitious companies.",
    ogTitle: "RiverLoom — AI & Custom Software Development Company",
    ogDescription:
      "We architect, design, and engineer world-class AI systems, platforms, and digital products for ambitious companies worldwide.",
    keywords: siteConfig.keywords,
    ogType: "website",
  },
  "/services": {
    title: `Software Development Services — ${BRAND_SUFFIX}`,
    description:
      "AI development, custom software, SaaS/CRM/ERP, web and mobile apps, and cloud/DevOps engineering — delivered end-to-end by RiverLoom's senior team.",
    keywords: [
      "software development services",
      "AI development company",
      "custom software development",
      "SaaS development",
      "mobile app development",
      "web development company",
      "cloud DevOps",
      "India software company",
    ],
    ogType: "website",
  },
  "/work": {
    title: `Portfolio — Software & App Projects by ${BRAND_SUFFIX}`,
    description:
      "Explore RiverLoom's portfolio: hotel management platforms, AI cybersecurity apps, education products, and mobile games shipped for clients and end users.",
    keywords: [
      "software portfolio",
      "app development portfolio",
      "AI product development",
      "SaaS case studies",
      "mobile app portfolio India",
    ],
    ogType: "website",
  },
  "/solutions": {
    title: `Engineering Solutions — ${BRAND_SUFFIX}`,
    description:
      "AI-first engineering, enterprise security, scalable cloud architecture, performance and SEO engineering, and long-term product partnerships from RiverLoom.",
    keywords: [
      "AI engineering solutions",
      "enterprise software security",
      "scalable cloud architecture",
      "performance engineering",
      "product engineering partner",
    ],
    ogType: "website",
  },
  "/about": {
    title: `About ${BRAND_SUFFIX} — Software Engineering Studio in India`,
    description:
      "RiverLoom Studio Private Limited is a software engineering studio in Ghaziabad, India crafting AI systems, platforms, and digital products for global clients.",
    keywords: [
      "about RiverLoom",
      "software engineering studio India",
      "software company Ghaziabad",
      "engineering team India",
    ],
    ogType: "website",
  },
  "/contact": {
    title: `Contact ${BRAND_SUFFIX} — Start Your Software Project`,
    description:
      "Talk to RiverLoom about your software project. Reach us at contact@riverloom.in or +91 70073 29693, or book a free 30-minute consultation. We reply within 24 hours.",
    keywords: [
      "contact RiverLoom",
      "hire software developers India",
      "software consultation Ghaziabad",
      "request a software quote",
    ],
    ogType: "website",
  },
  "/process": {
    title: `Our Process — How ${BRAND_SUFFIX} Delivers Software`,
    description:
      "Discovery, strategy, design, development, launch, and growth. See the six-phase engineering process RiverLoom uses to ship reliable software on schedule.",
    keywords: [
      "software development process",
      "agile delivery India",
      "product development methodology",
      "engineering process",
    ],
    ogType: "website",
  },
  "/privacy-policy": {
    title: `Privacy Policy — ${BRAND_SUFFIX}`,
    description:
      "How RiverLoom collects, uses, stores, and protects personal information, including analytics, advertising, and cookie practices.",
    robots: "index, follow",
    ogType: "website",
  },
  "/terms-and-conditions": {
    title: `Terms & Conditions — ${BRAND_SUFFIX}`,
    description:
      "The terms and conditions governing your use of RiverLoom's website and software engineering, AI, and consulting services.",
    robots: "index, follow",
    ogType: "website",
  },
  "/refund-policy": {
    title: `Refund Policy — ${BRAND_SUFFIX}`,
    description:
      "RiverLoom's refund policy for software development, consulting, AI, design, and SaaS engagements — with fair and transparent terms.",
    robots: "index, follow",
    ogType: "website",
  },
  "/cancellation-policy": {
    title: `Cancellation Policy — ${BRAND_SUFFIX}`,
    description:
      "RiverLoom's cancellation policy for projects, subscriptions, and services, covering client-initiated and RiverLoom-initiated cancellations.",
    robots: "index, follow",
    ogType: "website",
  },
  "/careers": {
    title: `Careers at ${BRAND_SUFFIX} — Engineering Jobs in India`,
    description:
      "Join RiverLoom and engineer the future of software. Explore engineering, design, and growth roles at our Ghaziabad studio.",
    keywords: [
      "RiverLoom careers",
      "software engineering jobs India",
      "developer jobs Ghaziabad",
      "tech jobs Delhi NCR",
    ],
    robots: "index, follow",
    ogType: "website",
  },
};
