import { content } from "@/shared/content";
import { RevealSection } from "@/shared/motion";
import { SectionHeader } from "@/shared/ui";
import { SignalStage } from "../components/signal-stage";

const { overline, headline } = content.landing.firstSignal;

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
          overline={overline}
          title={
            <span data-reveal="lines" className="block">
              {headline}
            </span>
          }
        />
      </div>
      <SignalStage />
    </RevealSection>
  );
}
