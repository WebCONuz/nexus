import type { Metadata } from "next";
import { CodexView } from "@/features/codex";

export const metadata: Metadata = {
  title: "Codex",
  description: "The Galactic Archive: civilizations, phenomena, technologies and events.",
};

export default function CodexPage() {
  return <CodexView />;
}
