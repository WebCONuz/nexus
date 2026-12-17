import { content } from "@/shared/content";
import { RevealSection } from "@/shared/motion";
import { Multiline, SectionHeader } from "@/shared/ui";
import { StarBackdrop } from "../components/star-backdrop";
import { UniverseMap } from "../components/universe-map";

const { overline, title, lead } = content.landing.universe;

export function UniversePreview() {
  return (
    <RevealSection
      aria-labelledby="universe-title"
      className="relative isolate overflow-hidden py-30"
    >
      <div className="absolute inset-0 -z-10 mask-y-from-85% opacity-70">
        <StarBackdrop />
      </div>
      <div className="relative z-10 page-container">
        <SectionHeader
          id="universe-title"
          size="h1"
          index="02"
          overline={overline}
          title={
            <span data-reveal="lines" className="block">
              <Multiline>{title}</Multiline>
            </span>
          }
          aside={<p className="text-ink-secondary type-body-m">{lead}</p>}
        />
      </div>
      <UniverseMap />
    </RevealSection>
  );
}
