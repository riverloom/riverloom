import Script from "next/script";
import { googleTagBootstrap } from "@/lib/google-tag-bootstrap";
import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import WhatsAppFab from "@/components/ui/WhatsAppFab";
import GoogleTag, { ConsentRestore } from "@/components/seo/GoogleTag";
import ConsentBanner from "@/components/seo/ConsentBanner";
import { MicrosoftClarity, RouteChangeTracker } from "@/components/seo/Analytics";
import EngagementTracker from "@/components/seo/EngagementTracker";
import { buildMetadata } from "@/lib/metadata";
import { defaultViewport } from "@/lib/viewport";
import { pageMeta, siteConfig } from "@/lib/site-config";
import { siteGraph } from "@/lib/schema";
import "./globals.css";

export const viewport: Viewport = defaultViewport;

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = buildMetadata(pageMeta["/"], "/");

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable}`}
      suppressHydrationWarning
    >
      <head>
        <Script id="gtag-bootstrap" strategy="beforeInteractive">{googleTagBootstrap()}</Script>
        {/* ─── Resource hints — only for origins actually used ─── */}
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />

        {/* ─── Google Search Console verification (from env) ─── */}
        {siteConfig.verification.google && (
          <meta
            name="google-site-verification"
            content={siteConfig.verification.google}
          />
        )}

        {/*
          ─── Site-wide JSON-LD graph ───
          Organization + WebSite + ProfessionalService, linked by stable @ids.
          Server-rendered so it is present in the initial HTML response.
        */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteGraph()) }}
        />
      </head>
      <body className="min-h-screen bg-[#F8F6F1] text-[#1C1C1C] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-[#081C15] focus:px-5 focus:py-3 focus:text-[15px] focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>

        <Navbar />
        <main id="main-content">{children}</main>
        <Footer />
        <WhatsAppFab />

        {/* ─── Measurement ─── */}
        <GoogleTag />
        <ConsentRestore />
        <ConsentBanner />
        <MicrosoftClarity />
        <RouteChangeTracker />
        <EngagementTracker />
      </body>
    </html>
  );
}
