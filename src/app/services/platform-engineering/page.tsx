import { serviceContents } from "@/data/service-content";
import ServicePageClient from "@/components/ui/ServicePageClient";
import JsonLd from "@/components/seo/JsonLd";
import {
  detailBreadcrumbs,
  servicePageJsonLd,
  servicePageMetadata,
} from "@/lib/service-seo";

const content = serviceContents["platform-engineering"];
const path = "/services/platform-engineering";

const seo = {
  title: content.metaTitle,
  description: content.metaDesc,
  path,
  name: content.title,
  serviceType: "Platform Engineering",
  keywords: [
    "platform engineering company",
    "internal developer platform",
    "internal tools development",
    "enterprise software India",
    "API gateway development",
  ],
  breadcrumbs: detailBreadcrumbs({
    sectionName: "Services",
    sectionPath: "/services",
    pageName: "Platform Engineering",
    pagePath: path,
  }),
  faqs: content.faqs,
};

export const metadata = servicePageMetadata(seo);

export default function PlatformEngineeringPage() {
  return (
    <>
      <JsonLd data={servicePageJsonLd(seo)} />
      <ServicePageClient content={content} />
    </>
  );
}
