import { getSolution } from "@/data/solutions";
import SolutionPageClient from "@/components/solutions/SolutionPageClient";
import JsonLd from "@/components/seo/JsonLd";
import {
  detailBreadcrumbs,
  servicePageJsonLd,
  servicePageMetadata,
} from "@/lib/service-seo";

const solution = getSolution("cloud")!;
const path = "/solutions/cloud";

const seo = {
  title: "Scalable Cloud Architecture — RiverLoom",
  description:
    "Multi-region, auto-scaling, fault-tolerant infrastructure engineered for growth. Your product should not slow down when you succeed.",
  path,
  name: solution.title,
  serviceType: "Cloud Architecture",
  keywords: [
    "cloud architecture consulting",
    "Kubernetes infrastructure",
    "multi-region deployment",
    "cloud cost optimization",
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
