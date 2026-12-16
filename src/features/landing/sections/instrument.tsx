import { RevealSection } from "@/shared/motion";
import { SectionHeader } from "@/shared/ui";
import { InstrumentShowcase } from "../components/instrument-showcase";
import { PerformanceStrip } from "../components/performance-strip";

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
          overline="The instrument"
          title={
            <span data-reveal="lines" className="block">
              An instrument,
              <br />
              not a website.
            </span>
          }
          aside={
            <p className="text-ink-secondary type-body-m">
              Camera, light and data move together — so the interface reads like a scientific tool,
              not a slideshow.
            </p>
          }
        />
        <InstrumentShowcase />
        <PerformanceStrip />
      </div>
    </RevealSection>
  );
}
