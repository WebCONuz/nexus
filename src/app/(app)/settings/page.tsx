import type { Metadata } from "next";
import { SettingsView } from "@/features/settings";

export const metadata: Metadata = {
  title: "Settings",
  description: "Render quality, motion, sound, camera and interface preferences.",
};

export default function SettingsPage() {
  return <SettingsView />;
}
