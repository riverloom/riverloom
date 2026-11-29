import { serviceContents } from "@/data/service-content";
import ServicePageClient from "@/components/ui/ServicePageClient";
import JsonLd from "@/components/seo/JsonLd";
import {
  detailBreadcrumbs,
  servicePageJsonLd,
  servicePageMetadata,
} from "@/lib/service-seo";

const content = serviceContents["custom-software"];
const path = "/services/custom-software";

const seo = {
  title: content.metaTitle,
  description: content.metaDesc,
  path,
  name: content.title,
  serviceType: "Custom Software Development",
  keywords: [
    "custom software development company",
    "bespoke software development India",
    "enterprise application development",
    "digital product development",
    "software development Ghaziabad",
  ],
  breadcrumbs: detailBreadcrumbs({
    sectionName: "Services",
    sectionPath: "/services",
    pageName: "Custom Software",
    pagePath: path,
  }),
  faqs: content.faqs,
};

export const metadata = servicePageMetadata(seo);

export default function CustomSoftwarePage() {
  return (
    <>
      <JsonLd data={servicePageJsonLd(seo)} />
      <ServicePageClient content={content} />
    </>
  );
}
