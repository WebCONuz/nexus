import { RevealSection } from "@/shared/motion";
import { SectionHeader } from "@/shared/ui";
import { SignalStage } from "../components/signal-stage";

export function FirstSignal() {
  return (
    <RevealSection
      id="first-signal"
      aria-labelledby="first-signal-title"
      className="relative scroll-mt-0 pt-30"
    >
      <div className="page-container">
        <SectionHeader
          id="first-signal-title"
          size="h1"
          index="01"
          overline="The first signal"
          title={
            <span data-reveal="lines" className="block lg:type-display-l">
              In cycle 2291, a message arrived{" "}
              <span className="text-ink-muted">that no one had sent.</span>
            </span>
          }
        />
      </div>
      <SignalStage />
    </RevealSection>
  );
}
