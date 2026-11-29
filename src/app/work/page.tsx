import { Metadata } from "next";
import WorkPageClient from "./WorkPageClient";
import CaseStudyLinks from "@/components/work/CaseStudyLinks";
import { buildMetadata } from "@/lib/metadata";
import { pageMeta } from "@/lib/site-config";

export const metadata: Metadata = buildMetadata(pageMeta["/work"], "/work");

export default function WorkPage() {
  return (
    <>
      <WorkPageClient />
      {/*
        The product grid above is a client component that opens details in a
        modal. This server-rendered list supplies the crawlable links to the
        individual case-study pages.
      */}
      <CaseStudyLinks />
    </>
  );
}
