import { serviceContents } from "@/data/service-content";
import ServicePageClient from "@/components/ui/ServicePageClient";
import JsonLd from "@/components/seo/JsonLd";
import {
  detailBreadcrumbs,
  servicePageJsonLd,
  servicePageMetadata,
} from "@/lib/service-seo";

const content = serviceContents["cloud-devops"];
const path = "/services/cloud-devops";

const seo = {
  title: content.metaTitle,
  description: content.metaDesc,
  path,
  name: content.title,
  serviceType: "Cloud Engineering and DevOps",
  keywords: [
    "cloud engineering company",
    "DevOps consulting India",
    "Kubernetes consulting",
    "AWS migration services",
    "API integration services",
  ],
  breadcrumbs: detailBreadcrumbs({
    sectionName: "Services",
    sectionPath: "/services",
    pageName: "Cloud & DevOps",
    pagePath: path,
  }),
  faqs: content.faqs,
};

export const metadata = servicePageMetadata(seo);

export default function CloudDevOpsPage() {
  return (
    <>
      <JsonLd data={servicePageJsonLd(seo)} />
      <ServicePageClient content={content} />
    </>
  );
}
