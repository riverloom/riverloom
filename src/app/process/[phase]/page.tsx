import { Metadata } from "next";
import { notFound } from "next/navigation";
import { processPhases } from "@/data/processPhases";
import PhaseDetailClient from "@/components/sections/process/PhaseDetailClient";
import { createMetadata } from "@/lib/metadata";

interface Props {
  params: Promise<{ phase: string }>;
}

export async function generateStaticParams() {
  return processPhases.map((phase) => ({
    phase: phase.id,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const phase = processPhases.find((p) => p.id === resolvedParams.phase);

  if (!phase) {
    return createMetadata({
      title: "Phase Not Found — RiverLoom",
      description: "The requested process phase could not be found.",
      path: `/process/${resolvedParams.phase}`,
      absoluteTitle: true,
      noIndex: true,
    });
  }

  return createMetadata({
    title: `${phase.title} Phase — RiverLoom Development Process`,
    description: phase.description,
    path: `/process/${phase.id}`,
    absoluteTitle: true,
    keywords: [
      `${phase.title} phase`,
      phase.subtitle,
      "software development process",
      "RiverLoom process",
    ],
  });
}

export default async function PhasePage({ params }: Props) {
  const resolvedParams = await params;
  const phaseExists = processPhases.some((p) => p.id === resolvedParams.phase);

  if (!phaseExists) {
    notFound();
  }

  return <PhaseDetailClient phaseId={resolvedParams.phase} />;
}
