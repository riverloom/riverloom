import { serviceContents } from "@/data/service-content";
import ServicePageClient from "@/components/ui/ServicePageClient";
import JsonLd from "@/components/seo/JsonLd";
import {
  detailBreadcrumbs,
  servicePageJsonLd,
  servicePageMetadata,
} from "@/lib/service-seo";

const content = serviceContents["mobile-development"];
const path = "/services/mobile-development";

const seo = {
  title: content.metaTitle,
  description: content.metaDesc,
  path,
  name: content.title,
  serviceType: "Mobile Application Development",
  keywords: [
    "mobile app development company",
    "Flutter app development",
    "React Native app development",
    "iOS app development India",
    "Android app development company",
  ],
  breadcrumbs: detailBreadcrumbs({
    sectionName: "Services",
    sectionPath: "/services",
    pageName: "Mobile Development",
    pagePath: path,
  }),
  faqs: content.faqs,
};

export const metadata = servicePageMetadata(seo);

export default function MobileDevelopmentPage() {
  return (
    <>
      <JsonLd data={servicePageJsonLd(seo)} />
      <ServicePageClient content={content} />
    </>
  );
}
