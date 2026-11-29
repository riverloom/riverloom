import { getSolution } from "@/data/solutions";
import SolutionPageClient from "@/components/solutions/SolutionPageClient";
import JsonLd from "@/components/seo/JsonLd";
import {
  detailBreadcrumbs,
  servicePageJsonLd,
  servicePageMetadata,
} from "@/lib/service-seo";

const solution = getSolution("business")!;
const path = "/solutions/business";

const seo = {
  title: "Business-Driven Innovation — RiverLoom",
  description:
    "We measure success in revenue growth, user retention, and market share — not sprint velocity. Technology decisions are business decisions.",
  path,
  name: solution.title,
  serviceType: "Digital Transformation Consulting",
  keywords: [
    "digital transformation services",
    "business process automation",
    "software ROI consulting",
    "enterprise digital strategy",
  ],
  breadcrumbs: detailBreadcrumbs({
    sectionName: "Solutions",
    sectionPath: "/solutions",
    pageName: solution.title,
    pagePath: path,
  }),
  faqs: solution.faqs,
};

export const metadata = servicePageMetadata(seo);

export default function Page() {
  return (
    <>
      <JsonLd data={servicePageJsonLd(seo)} />
      <SolutionPageClient solution={solution} />
    </>
  );
}
