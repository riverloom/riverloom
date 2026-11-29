import { serviceContents } from "@/data/service-content";
import ServicePageClient from "@/components/ui/ServicePageClient";
import JsonLd from "@/components/seo/JsonLd";
import {
  detailBreadcrumbs,
  servicePageJsonLd,
  servicePageMetadata,
} from "@/lib/service-seo";

const content = serviceContents["ai-solutions"];
const path = "/services/ai-solutions";

const seo = {
  title: content.metaTitle,
  description: content.metaDesc,
  path,
  name: content.title,
  serviceType: "Artificial Intelligence Development",
  keywords: [
    "AI development company India",
    "AI solutions",
    "intelligent automation",
    "custom LLM development",
    "AI chatbots",
    "computer vision development",
  ],
  breadcrumbs: detailBreadcrumbs({
    sectionName: "Services",
    sectionPath: "/services",
    pageName: "AI Solutions",
    pagePath: path,
  }),
  faqs: content.faqs,
};

export const metadata = servicePageMetadata(seo);

export default function AISolutionsPage() {
  return (
    <>
      <JsonLd data={servicePageJsonLd(seo)} />
      <ServicePageClient content={content} />
    </>
  );
}
