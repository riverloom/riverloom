/**
 * Portfolio detail-page rules.
 *
 * The sitemap previously listed every product while `src/app/work/[slug]`
 * did not exist, so every one of those URLs returned 404. Googlebot crawled
 * dozens of dead URLs — an efficient way to lose crawl budget on a site that
 * is already struggling to be indexed.
 *
 * Both the route and `routes.ts` now derive from `detailProducts`, so a URL
 * can never be advertised in the sitemap without a real page behind it.
 */
import { products, type Product } from "@/data/products";

export function productPath(slug: string): string {
  return `/work/${slug}`;
}

/**
 * A product earns a detail page only when it has genuine substance.
 *
 * 15 of the 30 catalogue entries carry empty `features`, `problem`, `outcome`
 * and `timeline` fields. Rendering those as pages would create thin,
 * near-duplicate content — worse for SEO than not having the page at all.
 * They remain listed on /work, where a one-line description is appropriate.
 */
export function hasDetailContent(product: Product): boolean {
  return (
    product.features.length > 0 &&
    product.problem.trim().length > 0 &&
    product.outcome.trim().length > 0
  );
}

/** Products with enough real content to justify an indexable page. */
export const detailProducts: Product[] = products.filter(hasDetailContent);

export function getDetailProduct(slug: string): Product | undefined {
  return detailProducts.find((product) => product.slug === slug);
}

/** Every valid `/work/{slug}` path. */
export const detailProductPaths: string[] = detailProducts.map((p) =>
  productPath(p.slug),
);
