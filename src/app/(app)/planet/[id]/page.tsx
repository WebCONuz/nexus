import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlanetById, planets } from "@/entities/planet";
import { PlanetView } from "@/features/planet";

/** Seed data is complete at build time, so any other id is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return planets.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/planet/[id]">): Promise<Metadata> {
  const planet = getPlanetById((await params).id);
  return planet ? { title: planet.name, description: planet.summary } : {};
}

export default async function PlanetPage({ params }: PageProps<"/planet/[id]">) {
  const planet = getPlanetById((await params).id);
  if (!planet) notFound();
  return <PlanetView planet={planet} />;
}
