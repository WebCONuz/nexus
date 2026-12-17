import { content } from "@/shared/content";
import { RevealSection } from "@/shared/motion";
import { Multiline, SectionHeader } from "@/shared/ui";
import { InstrumentShowcase } from "../components/instrument-showcase";
import { PerformanceStrip } from "../components/performance-strip";

const { overline, title, lead } = content.landing.instrument;

export function Instrument() {
  return (
    <RevealSection
      aria-labelledby="instrument-title"
      className="relative isolate overflow-x-clip py-30"
    >
      <div className="page-container">
        <SectionHeader
          id="instrument-title"
          size="h1"
          index="04"
          overline={overline}
          title={
            <span data-reveal="lines" className="block">
              <Multiline>{title}</Multiline>
            </span>
          }
          aside={<p className="text-ink-secondary type-body-m">{lead}</p>}
        />
        <InstrumentShowcase />
        <PerformanceStrip />
      </div>
    </RevealSection>
  );
}
