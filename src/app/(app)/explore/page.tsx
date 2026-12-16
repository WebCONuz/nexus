import type { Metadata } from "next";
import { ExploreView } from "@/features/explore";

export const metadata: Metadata = {
  title: "Explore",
  description: "Browse galaxies, worlds, anomalies and artifacts in the Discovery Center.",
};

export default function ExplorePage() {
  return <ExploreView />;
}
