import type { Metadata } from "next";
import { UniverseView } from "@/features/universe";

export const metadata: Metadata = {
  title: "Universe",
  description: "Navigate the NEXUS region in real-time 3D.",
};

export default function UniversePage() {
  return <UniverseView />;
}
