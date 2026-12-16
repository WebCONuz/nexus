import type { Metadata } from "next";
import { SettingsForm } from "@/features/settings";

export const metadata: Metadata = {
  title: "Settings",
  description: "Render quality, motion, sound and interface preferences.",
};

export default function SettingsPage() {
  return (
    <div className="page-container pt-32 pb-20">
      <header>
        <p className="type-overline text-ink-secondary">Settings</p>
        <h1 className="mt-4 type-h1">Tune your instrument.</h1>
      </header>
      <div className="mt-12 max-w-230">
        <SettingsForm />
      </div>
    </div>
  );
}
