import { content } from "@/shared/content";
import { RevealSection } from "@/shared/motion";
import { Multiline, SectionHeader } from "@/shared/ui";
import { DiscoveryGrid } from "../components/discovery-grid";

const { overline, title } = content.landing.featured;

export function FeaturedDiscoveries() {
  return (
    <RevealSection aria-labelledby="featured-title" className="py-30">
      <div className="page-container">
        <SectionHeader
          id="featured-title"
          size="h1"
          index="03"
          overline={overline}
          title={
            <span data-reveal="lines" className="block">
              <Multiline>{title}</Multiline>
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
