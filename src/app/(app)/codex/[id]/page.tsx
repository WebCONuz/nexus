import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { codexEntries, getCodexEntryById } from "@/entities/codex-entry";
import { CodexEntryView } from "@/features/codex";

/** Seed data is complete at build time, so any other id is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return codexEntries.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/codex/[id]">): Promise<Metadata> {
  const entry = getCodexEntryById((await params).id);
  return entry ? { title: `${entry.title} · Codex`, description: entry.summary } : {};
}

export default async function CodexEntryPage({ params }: PageProps<"/codex/[id]">) {
  const entry = getCodexEntryById((await params).id);
  if (!entry) notFound();
  return <CodexEntryView entry={entry} />;
}
