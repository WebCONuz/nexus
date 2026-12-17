import type { Metadata } from "next";
import { EncyclopediaView } from "@/features/ensiklopediya";
import { messages } from "@/shared/i18n";

export const metadata: Metadata = {
  title: messages.encyclopedia.name,
  description: messages.encyclopedia.lead,
};

export default function EncyclopediaPage() {
  return <EncyclopediaView />;
}
