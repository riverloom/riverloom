import { notFound } from "next/navigation";
import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import WorkDetailClient from "@/components/work/WorkDetailClient";
import { createMetadata, absoluteUrl } from "@/lib/metadata";
import {
  breadcrumbSchema,
  creativeWorkSchema,
  webPageSchema,
} from "@/lib/schema";
import { detailProducts, getDetailProduct, productPath } from "@/lib/work";

interface RouteParams {
  params: Promise<{ slug: string }>;
}

/**
 * Only products with substantive content get a page.
 * Anything else must 404 — a thin page is worse for SEO than no page, and the
 * sitemap only lists this same set (see `src/lib/work.ts`).
 */
export function generateStaticParams() {
  return detailProducts.map((product) => ({ slug: product.slug }));
}

/** Prerender only the known slugs; unknown ones fall through to a real 404. */
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: RouteParams): Promise<Metadata> {
  const { slug } = await params;
  const product = getDetailProduct(slug);

  if (!product) {
    return { title: "Project not found", robots: { index: false, follow: true } };
  }

  return createMetadata({
    title: `${product.name} — ${product.category} Case Study | RiverLoom`,
    description: `${product.name}: ${product.description}`,
    path: productPath(product.slug),
    keywords: [
      product.name,
      product.category,
      ...product.techStack,
      "software case study",
      "RiverLoom portfolio",
    ],
    absoluteTitle: true,
  });
}

export default async function WorkDetailPage({ params }: RouteParams) {
  const { slug } = await params;
  const product = getDetailProduct(slug);

  if (!product) notFound();

  const path = productPath(product.slug);

  const jsonLd: Record<string, unknown>[] = [
    webPageSchema({
      name: `${product.name} — ${product.category} Case Study`,
      description: product.description,
      path,
      breadcrumbs: [
        { name: "Home", item: "/" },
        { name: "Work", item: "/work" },
        { name: product.name, item: path },
      ],
    }),
    creativeWorkSchema({
      name: product.name,
      description: product.longDescription,
      path,
      image: product.logo,
      genre: product.category,
      externalUrl: product.links[0]?.url,
    }),
    breadcrumbSchema([
      { name: "Home", item: "/" },
      { name: "Work", item: "/work" },
      { name: product.name, item: path },
    ]),
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <WorkDetailClient product={product} />
    </>
  );
}
