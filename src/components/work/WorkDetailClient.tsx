"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight, CheckCircle2, ExternalLink } from "lucide-react";
import type { Product } from "@/data/products";
import { detailProducts, productPath } from "@/lib/work";

const EASE = [0.16, 1, 0.3, 1] as const;

const statusLabel: Record<Product["status"], string> = {
  published: "Live",
  "coming-soon": "Coming soon",
  "in-development": "In development",
};

export default function WorkDetailClient({ product }: { product: Product }) {
  const otherProjects = detailProducts
    .filter((p) => p.slug !== product.slug)
    .slice(0, 3);

  return (
    <div className="bg-[#F8F6F1]">
      {/* ─── Hero ─── */}
      <section className="relative overflow-hidden pt-32 pb-16 md:pt-40 md:pb-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full blur-[160px]"
          style={{ background: `${product.accent}14` }}
        />

        <div className="relative z-10 mx-auto max-w-[1280px] px-5 md:px-10">
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex flex-wrap items-center gap-2 text-sm text-[var(--color-text-tertiary)]">
              <li>
                <Link href="/" className="transition-colors hover:text-[var(--color-accent)]">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/work" className="transition-colors hover:text-[var(--color-accent)]">
                  Work
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-medium text-[var(--color-text)]">
                {product.name}
              </li>
            </ol>
          </nav>

          <div className="grid items-start gap-10 md:grid-cols-[1fr_auto]">
            <div>
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <span className="badge-premium inline-flex">{product.category}</span>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                  style={{ background: `${product.accent}14`, color: product.accent }}
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ background: product.accent }}
                  />
                  {statusLabel[product.status]}
                </span>
              </div>

              <motion.h1
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: EASE }}
                className="mb-4 text-[clamp(2.25rem,5vw,4rem)] font-black leading-[1.05] tracking-[-0.04em] text-[var(--color-text)]"
              >
                {product.name}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.6, ease: EASE }}
                className="mb-5 max-w-2xl text-xl italic"
                style={{ color: product.accent }}
              >
                {product.tagline}
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18, duration: 0.6, ease: EASE }}
                className="max-w-2xl text-lg leading-relaxed text-[var(--color-text-secondary)]"
              >
                {product.longDescription}
              </motion.p>

              {product.links.length > 0 && (
                <div className="mt-8 flex flex-wrap gap-3">
                  {product.links.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-accent)] px-6 py-3 font-semibold text-white transition-all duration-300 hover:bg-[var(--color-accent-light)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-text)]"
                    >
                      {link.label}
                      <ExternalLink aria-hidden="true" className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15, duration: 0.6, ease: EASE }}
              className="flex h-32 w-32 items-center justify-center rounded-[28px] border border-[var(--color-border)] bg-white p-5 shadow-[0_4px_20px_rgba(0,0,0,0.05)] md:h-40 md:w-40"
            >
              <Image
                src={product.logo}
                alt={`${product.name} app icon`}
                width={120}
                height={120}
                className="h-full w-full object-contain"
                priority
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── Problem ─── */}
      <Section title="The problem" index={0}>
        <p className="text-lg leading-relaxed text-[var(--color-text-secondary)]">
          {product.problem}
        </p>
        {product.audience && (
          <p className="mt-4 text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
            <span className="font-semibold text-[var(--color-text)]">Built for: </span>
            {product.audience}
          </p>
        )}
      </Section>

      {/* ─── Features ─── */}
      {product.features.length > 0 && (
        <Section title="What we built" index={1} soft>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {product.features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ delay: i * 0.06, duration: 0.45, ease: EASE }}
                className="rounded-[20px] border border-[var(--color-border)] bg-white p-6"
              >
                <CheckCircle2
                  aria-hidden="true"
                  className="mb-3 h-5 w-5"
                  style={{ color: product.accent }}
                />
                <h3 className="mb-2 text-base font-bold text-[var(--color-text)]">
                  {feature.title}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </Section>
      )}

      {/* ─── Architecture & challenges ─── */}
      {(product.architecture || product.challenges) && (
        <Section title="How it works" index={2}>
          <div className="grid gap-6 md:grid-cols-2">
            {product.architecture && (
              <div className="rounded-[24px] border border-[var(--color-border)] bg-white p-7">
                <h3 className="mb-3 text-base font-bold text-[var(--color-text)]">
                  Architecture
                </h3>
                <p className="text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
                  {product.architecture}
                </p>
              </div>
            )}
            {product.challenges && (
              <div className="rounded-[24px] border border-[var(--color-border)] bg-white p-7">
                <h3 className="mb-3 text-base font-bold text-[var(--color-text)]">
                  The hardest part
                </h3>
                <p className="text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
                  {product.challenges}
                </p>
              </div>
            )}
          </div>
        </Section>
      )}

      {/* ─── Outcome ─── */}
      {product.outcome && (
        <Section title="Outcome" index={3} soft>
          <p className="text-lg leading-relaxed text-[var(--color-text-secondary)]">
            {product.outcome}
          </p>
        </Section>
      )}

      {/* ─── Timeline ─── */}
      {product.timeline.length > 0 && (
        <Section title="How it was delivered" index={4}>
          <ol className="grid gap-4 md:grid-cols-3">
            {product.timeline.map((phase, i) => (
              <li
                key={`${phase.phase}-${i}`}
                className="rounded-[20px] border border-[var(--color-border)] bg-white p-6"
              >
                <span
                  className="mb-3 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold"
                  style={{ background: `${product.accent}14`, color: product.accent }}
                >
                  {i + 1}
                </span>
                <h3 className="mb-1.5 text-base font-bold text-[var(--color-text)]">
                  {phase.phase}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  {phase.description}
                </p>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {/* ─── Tech stack ─── */}
      {product.techStack.length > 0 && (
        <Section title="Technology" index={5} soft>
          <ul className="flex flex-wrap gap-3">
            {product.techStack.map((tech) => (
              <li
                key={tech}
                className="rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-sm font-medium text-[var(--color-text-secondary)]"
              >
                {tech}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* ─── Other projects + CTA ─── */}
      <section className="relative overflow-hidden py-20 md:py-24">
        <div className="mx-auto max-w-[1280px] px-5 md:px-10">
          <h2 className="mb-8 text-[clamp(1.5rem,3vw,2.25rem)] font-bold leading-[1.1] tracking-[-0.03em] text-[var(--color-text)]">
            More of our work
          </h2>

          <div className="mb-12 grid gap-4 md:grid-cols-3">
            {otherProjects.map((other) => (
              <Link
                key={other.slug}
                href={productPath(other.slug)}
                className="group flex items-center gap-4 rounded-[24px] border border-[var(--color-border)] bg-white p-5 transition-all duration-300 hover:border-[rgba(22,155,98,0.3)] hover:shadow-[0_4px_20px_rgba(0,0,0,0.06)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
              >
                <Image
                  src={other.logo}
                  alt=""
                  width={48}
                  height={48}
                  className="h-12 w-12 flex-shrink-0 rounded-xl object-contain"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-base font-bold text-[var(--color-text)] transition-colors group-hover:text-[var(--color-accent)]">
                    {other.name}
                  </h3>
                  <p className="truncate text-sm text-[var(--color-text-secondary)]">
                    {other.category}
                  </p>
                </div>
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-4 w-4 flex-shrink-0 text-[var(--color-text-tertiary)] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--color-accent)]"
                />
              </Link>
            ))}
          </div>

          <div className="rounded-[28px] border border-[var(--color-border)] bg-white p-8 text-center md:p-12">
            <h2 className="mb-3 text-[clamp(1.5rem,3vw,2.25rem)] font-bold leading-[1.15] tracking-[-0.03em] text-[var(--color-text)]">
              Building something similar?
            </h2>
            <p className="mx-auto mb-7 max-w-xl text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
              Tell us what you are trying to ship. We will tell you what it takes,
              what it costs, and whether we are the right team for it.
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-accent)] px-8 py-4 font-semibold text-white transition-all duration-300 hover:bg-[var(--color-accent-light)]"
            >
              Start a conversation
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ══════════════════════════════════════════════
   LAYOUT PRIMITIVE
   ══════════════════════════════════════════════ */

function Section({
  title,
  index,
  soft = false,
  children,
}: {
  title: string;
  index: number;
  soft?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      className={`relative overflow-hidden py-16 md:py-20 ${soft ? "bg-section-soft-green" : ""}`}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.5, ease: EASE }}
        className="mx-auto max-w-[1000px] px-5 md:px-10"
      >
        <h2 className="mb-6 text-sm font-semibold uppercase tracking-[0.15em] text-[var(--color-accent)]">
          {title}
        </h2>
        {children}
      </motion.div>
    </section>
  );
}
