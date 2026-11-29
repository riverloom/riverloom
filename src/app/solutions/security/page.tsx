import { getSolution } from "@/data/solutions";
import SolutionPageClient from "@/components/solutions/SolutionPageClient";
import JsonLd from "@/components/seo/JsonLd";
import {
  detailBreadcrumbs,
  servicePageJsonLd,
  servicePageMetadata,
} from "@/lib/service-seo";

const solution = getSolution("security")!;
const path = "/solutions/security";

const seo = {
  title: "Enterprise-Grade Security — RiverLoom",
  description:
    "Zero-trust architecture, end-to-end encryption, and SOC 2 aligned processes built in from the first line of code — not patched in after launch.",
  path,
  name: solution.title,
  serviceType: "Application Security Engineering",
  keywords: [
    "application security services",
    "zero trust architecture",
    "SOC 2 readiness consulting",
    "HIPAA compliant software development",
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
