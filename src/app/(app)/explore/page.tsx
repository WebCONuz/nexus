import type { Metadata } from "next";
import { ExploreView } from "@/features/explore";
import { content } from "@/shared/content";
import { messages } from "@/shared/i18n";

export const metadata: Metadata = {
  title: messages.explore.name,
  description: content.exploreHeader.lead,
};

export default function ExplorePage() {
  return <ExploreView />;
}
