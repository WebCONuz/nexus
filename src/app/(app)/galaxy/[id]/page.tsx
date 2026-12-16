import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getGalaxyById, galaxies } from "@/entities/galaxy";
import { GalaxyView } from "@/features/galaxy";

/** Seed data is complete at build time, so any other id is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return galaxies.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/galaxy/[id]">): Promise<Metadata> {
  const galaxy = getGalaxyById((await params).id);
  return galaxy ? { title: galaxy.name, description: galaxy.summary } : {};
}

export default async function GalaxyPage({ params }: PageProps<"/galaxy/[id]">) {
  const galaxy = getGalaxyById((await params).id);
  if (!galaxy) notFound();
  return <GalaxyView galaxy={galaxy} />;
}
