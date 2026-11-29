import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { detailProducts, productPath } from "@/lib/work";

/**
 * Server-rendered index of portfolio case studies.
 *
 * The /work grid opens each project in a client-side modal, so it exposes no
 * crawlable `<a href>` to the detail pages. Without this block the case studies
 * would be orphaned — reachable only if a crawler executed JavaScript and
 * discovered a route that no link pointed at.
 *
 * This lists the same set the sitemap advertises, in the initial HTML.
 */
export default function CaseStudyLinks() {
  if (detailProducts.length === 0) return null;

  return (
    <section
      aria-labelledby="case-studies-heading"
      className="relative mx-auto max-w-[1280px] px-5 pb-20 md:px-10 md:pb-28"
    >
      <h2
        id="case-studies-heading"
        className="mb-2 text-sm font-semibold uppercase tracking-[0.15em] text-[var(--color-accent)]"
      >
        Case studies
      </h2>
      <p className="mb-8 max-w-2xl text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
        In-depth write-ups of the products we have shipped — the problem, the
        architecture decisions, and what the outcome actually was.
      </p>

      <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {detailProducts.map((product) => (
          <li key={product.slug}>
            <Link
              href={productPath(product.slug)}
              className="group flex h-full items-center gap-4 rounded-[20px] border border-[var(--color-border)] bg-white p-4 transition-all duration-300 hover:border-[rgba(22,155,98,0.3)] hover:shadow-[0_4px_20px_rgba(0,0,0,0.06)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
            >
              <Image
                src={product.logo}
                alt=""
                width={44}
                height={44}
                className="h-11 w-11 flex-shrink-0 rounded-xl object-contain"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-bold text-[var(--color-text)] transition-colors group-hover:text-[var(--color-accent)]">
                  {product.name}
                </span>
                <span className="block truncate text-sm text-[var(--color-text-secondary)]">
                  {product.category}
                </span>
              </span>
              <ArrowUpRight
                aria-hidden="true"
                className="h-4 w-4 flex-shrink-0 text-[var(--color-text-tertiary)] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--color-accent)]"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
