import { getSolution } from "@/data/solutions";
import SolutionPageClient from "@/components/solutions/SolutionPageClient";
import JsonLd from "@/components/seo/JsonLd";
import {
  detailBreadcrumbs,
  servicePageJsonLd,
  servicePageMetadata,
} from "@/lib/service-seo";

const solution = getSolution("ai-engineering")!;
const path = "/solutions/ai-engineering";

const seo = {
  title: "AI-First Engineering — RiverLoom",
  description:
    "We embed machine learning, LLMs, and intelligent automation at the core of your product so every system learns, adapts, and improves continuously.",
  path,
  name: solution.title,
  serviceType: "AI Engineering",
  keywords: [
    "AI engineering company",
    "LLM integration services",
    "MLOps consulting",
    "AI product development",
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
