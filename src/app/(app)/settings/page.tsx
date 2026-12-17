import type { Metadata } from "next";
import { SettingsView } from "@/features/settings";
import { messages } from "@/shared/i18n";

export const metadata: Metadata = {
  title: messages.settings.name,
  description: messages.settings.lead,
};

export default function SettingsPage() {
  return <SettingsView />;
}
