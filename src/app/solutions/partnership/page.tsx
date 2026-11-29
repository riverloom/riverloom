import { getSolution } from "@/data/solutions";
import SolutionPageClient from "@/components/solutions/SolutionPageClient";
import JsonLd from "@/components/seo/JsonLd";
import {
  detailBreadcrumbs,
  servicePageJsonLd,
  servicePageMetadata,
} from "@/lib/service-seo";

const solution = getSolution("partnership")!;
const path = "/solutions/partnership";

const seo = {
  title: "Long-Term Product Partnership — RiverLoom",
  description:
    "Continuous optimization, shared roadmaps, and a dedicated engineering team that knows your product as well as you do.",
  path,
  name: solution.title,
  serviceType: "Dedicated Product Engineering Partnership",
  keywords: [
    "dedicated development team India",
    "product engineering partner",
    "outsourced CTO services",
    "long term software development partner",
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
