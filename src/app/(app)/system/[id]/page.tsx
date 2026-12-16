import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStarSystemById, starSystems } from "@/entities/star-system";
import { StarSystemView } from "@/features/star-system";

/** Seed data is complete at build time, so any other id is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return starSystems.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/system/[id]">): Promise<Metadata> {
  const system = getStarSystemById((await params).id);
  return system ? { title: system.name, description: system.summary } : {};
}

export default async function StarSystemPage({ params }: PageProps<"/system/[id]">) {
  const system = getStarSystemById((await params).id);
  if (!system) notFound();
  return <StarSystemView system={system} />;
}
