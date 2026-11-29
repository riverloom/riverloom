"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { allSolutions } from "@/data/solutions";
import AiFirstIllustration from "@/components/ui/svg-illustrations/AiFirstIllustration";
import ShieldIllustration from "@/components/ui/svg-illustrations/ShieldIllustration";
import CloudArchitectureIllustration from "@/components/ui/svg-illustrations/CloudArchitectureIllustration";
import PerformanceIllustration from "@/components/ui/svg-illustrations/PerformanceIllustration";
import PartnershipIllustration from "@/components/ui/svg-illustrations/PartnershipIllustration";
import InnovationIllustration from "@/components/ui/svg-illustrations/InnovationIllustration";

/**
 * Illustrations are keyed by slug, matching `SolutionPageLayout`.
 * Both surfaces read the same map so a solution always carries the same mark.
 */
const illustrationMap: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  "ai-engineering": AiFirstIllustration,
  security: ShieldIllustration,
  cloud: CloudArchitectureIllustration,
  performance: PerformanceIllustration,
  partnership: PartnershipIllustration,
  business: InnovationIllustration,
};

const EASE = [0.16, 1, 0.3, 1] as const;

export default function SolutionsIndexClient() {
  return (
    <div className="bg-[#F8F6F1]">
      {/* ─── Hero ─── */}
      <section className="relative overflow-hidden pt-32 pb-16 md:pt-40 md:pb-20">
        <div className="pointer-events-none absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-[rgba(22,155,98,0.06)] blur-[160px]" />

        <div className="relative z-10 mx-auto max-w-[1280px] px-5 md:px-10">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5, ease: EASE }}
            className="badge-premium mb-5 inline-flex"
          >
            Six engineering practices
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6, ease: EASE }}
            className="mb-5 max-w-3xl text-[clamp(2.5rem,5.5vw,4.5rem)] font-black leading-[1.04] tracking-[-0.04em] text-[var(--color-text)]"
          >
            Engineering solutions,{" "}
            <span className="text-[var(--color-accent)]">not service menus</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6, ease: EASE }}
            className="max-w-2xl text-lg leading-relaxed text-[var(--color-text-secondary)]"
          >
            AI-first engineering, enterprise security, scalable cloud, performance
            and SEO, long-term partnership, and business-driven innovation. Each
            practice is a way of working we apply to real products — not a page
            built to rank.
          </motion.p>
        </div>
      </section>

      {/* ─── Solution grid ─── */}
      <section className="relative overflow-hidden pb-20 md:pb-28">
        <div className="mx-auto max-w-[1280px] px-5 md:px-10">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {allSolutions.map((solution, index) => {
              const Illustration = illustrationMap[solution.slug];

              return (
                <motion.article
                  key={solution.slug}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ delay: index * 0.07, duration: 0.5, ease: EASE }}
                  className="h-full"
                >
                  <Link
                    href={`/solutions/${solution.slug}`}
                    className="group flex h-full flex-col rounded-[24px] border border-[var(--color-border)] bg-white p-7 transition-all duration-300 hover:border-[rgba(22,155,98,0.3)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.06)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
                  >
                    <div className="mb-6 flex items-start justify-between">
                      {Illustration && (
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-accent-subtle)]">
                          <Illustration className="h-10 w-10" />
                        </div>
                      )}
                      <ArrowUpRight
                        aria-hidden="true"
                        className="h-5 w-5 text-[var(--color-text-tertiary)] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--color-accent)]"
                      />
                    </div>

                    <h2 className="mb-1.5 text-xl font-bold leading-snug text-[var(--color-text)] transition-colors group-hover:text-[var(--color-accent)]">
                      {solution.title}
                    </h2>
                    <p className="mb-3 text-sm font-medium italic text-[var(--color-accent)]">
                      {solution.tagline}
                    </p>
                    <p className="mb-6 flex-1 text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
                      {solution.heroDescription}
                    </p>

                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-accent)]">
                      Explore this solution
                      <span aria-hidden="true">→</span>
                    </span>
                  </Link>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="relative overflow-hidden bg-section-soft-green py-20 md:py-24">
        <div className="mx-auto max-w-[900px] px-5 text-center md:px-10">
          <h2 className="mb-4 text-[clamp(1.75rem,3.5vw,2.75rem)] font-bold leading-[1.1] tracking-[-0.03em] text-[var(--color-text)]">
            Not sure which practice you need?
          </h2>
          <p className="mx-auto mb-8 max-w-xl text-lg leading-relaxed text-[var(--color-text-secondary)]">
            Tell us what you are building and we will tell you honestly which of
            these applies — including when the answer is none of them.
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-accent)] px-8 py-4 font-semibold text-white transition-all duration-300 hover:bg-[var(--color-accent-light)]"
            >
              Start a conversation
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-white px-8 py-4 font-semibold text-[var(--color-text)] transition-all duration-300 hover:bg-[var(--color-card)]"
            >
              Browse services
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
