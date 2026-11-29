import { getSolution } from "@/data/solutions";
import SolutionPageClient from "@/components/solutions/SolutionPageClient";
import JsonLd from "@/components/seo/JsonLd";
import {
  detailBreadcrumbs,
  servicePageJsonLd,
  servicePageMetadata,
} from "@/lib/service-seo";

const solution = getSolution("performance")!;
const path = "/solutions/performance";

const seo = {
  title: "Performance & SEO Excellence — RiverLoom",
  description:
    "Sub-100ms responses, 95+ Lighthouse scores, and Core Web Vitals that search engines reward. We build experiences users love and algorithms rank.",
  path,
  name: solution.title,
  serviceType: "Web Performance and Technical SEO",
  keywords: [
    "Core Web Vitals optimization",
    "technical SEO services",
    "Lighthouse performance audit",
    "website speed optimization India",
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
