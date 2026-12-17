import type { Metadata } from "next";
import { UniverseView } from "@/features/universe";
import { messages } from "@/shared/i18n";

export const metadata: Metadata = {
  title: messages.universe.title,
  description: messages.universe.lead,
};

export default function UniversePage() {
  return <UniverseView />;
}
