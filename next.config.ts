import type { NextConfig } from "next";

/**
 * Content Security Policy.
 *
 * `script-src` / `img-src` / `connect-src` include only the Google endpoints the
 * Ads + GA4 tags actually use:
 *   - www.googletagmanager.com   (gtag.js)
 *   - *.google-analytics.com     (GA4 hits)
 *   - *.googleadservices.com     (Ads conversion pings)
 *   - www.google.com / *.doubleclick.net (Ads remarketing + conversion iframes)
 * `'unsafe-inline'` is required for the inline Consent Mode bootstrap that must
 * run before any third-party script; `'unsafe-eval'` is required by the Three.js
 * WebGL shaders used in the hero scene.
 */
const GOOGLE_SCRIPT_SRC = [
  "https://www.googletagmanager.com",
  "https://www.google-analytics.com",
  "https://www.googleadservices.com",
  "https://googleads.g.doubleclick.net",
];

const GOOGLE_CONNECT_SRC = [
  "https://www.googletagmanager.com",
  "https://www.google-analytics.com",
  "https://analytics.google.com",
  "https://*.google-analytics.com",
  "https://www.googleadservices.com",
  "https://googleads.g.doubleclick.net",
  "https://pagead2.googlesyndication.com",
  "https://www.google.com",
];

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-eval' 'unsafe-inline' ${GOOGLE_SCRIPT_SRC.join(" ")}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' ${GOOGLE_CONNECT_SRC.join(" ")} https://*.clarity.ms https://www.clarity.ms`,
  "frame-src 'self' https://www.googletagmanager.com https://www.google.com https://td.doubleclick.net https://bid.g.doubleclick.net",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "upgrade-insecure-requests",
].join("; ");

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },

  compress: true,
  productionBrowserSourceMaps: false,
  poweredByHeader: false,

  /* ─── Redirects ─── */
  async redirects() {
    return [
      // Short marketing URLs → canonical policy pages (permanent, single hop).
      { source: "/privacy", destination: "/privacy-policy", permanent: true },
      { source: "/terms", destination: "/terms-and-conditions", permanent: true },
      { source: "/refund", destination: "/refund-policy", permanent: true },
      { source: "/cancellation", destination: "/cancellation-policy", permanent: true },

      // Trailing-slash normalisation for nested page routes.
      {
        source: "/services/",
        destination: "/services",
        permanent: true,
      },
      // www → apex. Hosted at the edge too; this is a safety net.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.riverloom.in" }],
        destination: "https://riverloom.in/:path*",
        permanent: true,
      },
    ];
  },

  /* ─── Security + caching headers ─── */
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: [
              "camera=()",
              "microphone=()",
              "geolocation=()",
              "payment=()",
              "usb=()",
              "interest-cohort=()",
            ].join(", "),
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          { key: "X-DNS-Prefetch-Control", value: "on" },
          // Frame protection is enforced via CSP frame-ancestors; X-Frame-Options
          // is kept as a legacy fallback using the equivalent directive value.
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
      // HTML must revalidate so metadata changes ship immediately after deploy.
      {
        source: "/:path((?!_next/static|assets|api|favicon|manifest|robots|sitemap|apple-icon|icon).*)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
        ],
      },
      // Hashed build output is immutable.
      {
        source: "/_next/static/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/assets/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      // Brand/social assets: cacheable but replaceable within a day.
      {
        source: "/(favicon.ico|favicon-48x48.png|favicon-96x96.png|icon.svg|apple-icon.png|og-image.png|manifest.webmanifest)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
    ];
  },
};

export default nextConfig;
