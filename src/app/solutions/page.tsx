import JsonLd from "@/components/seo/JsonLd";
import SolutionsIndexClient from "@/components/solutions/SolutionsIndexClient";
import { buildMetadata } from "@/lib/metadata";
import { breadcrumbSchema, webPageSchema } from "@/lib/schema";
import { siteConfig, pageMeta } from "@/lib/site-config";
import { allSolutions } from "@/data/solutions";

const path = "/solutions";

export const metadata = buildMetadata(pageMeta["/solutions"], path);

/**
 * CollectionPage + BreadcrumbList, plus an ItemList of the six solution
 * practices so search engines can see the listing structure directly.
 */
const collectionSchema = {
  ...webPageSchema({
    name: pageMeta["/solutions"].title,
    description: pageMeta["/solutions"].description,
    path,
    type: "CollectionPage",
    breadcrumbs: [
      { name: "Home", item: "/" },
      { name: "Solutions", item: path },
    ],
  }),
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: allSolutions.length,
    itemListElement: allSolutions.map((solution, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: solution.title,
      url: `${siteConfig.url}/solutions/${solution.slug}`,
    })),
  },
};

export default function SolutionsPage() {
  return (
    <>
      <JsonLd
        data={[
          collectionSchema,
          breadcrumbSchema([
            { name: "Home", item: "/" },
            { name: "Solutions", item: path },
          ]),
        ]}
      />
      <SolutionsIndexClient />
    </>
  );
}
