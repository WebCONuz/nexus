import { RevealSection } from "@/shared/motion";
import { SectionHeader } from "@/shared/ui";
import { DiscoveryGrid } from "../components/discovery-grid";

export function FeaturedDiscoveries() {
  return (
    <RevealSection aria-labelledby="featured-title" className="py-30">
      <div className="page-container">
        <SectionHeader
          id="featured-title"
          size="h1"
          index="03"
          overline="Featured discoveries"
          title={
            <span data-reveal="lines" className="block max-w-160">
              Recently charted by Explorers.
            </span>
          }
        />
        <div data-reveal>
          <DiscoveryGrid />
        </div>
      </div>
    </RevealSection>
  );
}
