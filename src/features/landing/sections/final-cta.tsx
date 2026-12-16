import { routes } from "@/shared/config/routes";
import { ArrowRightIcon, CodexIcon } from "@/shared/icons";
import { RevealSection } from "@/shared/motion";
import { ButtonLink } from "@/shared/ui";

/** TODO(landing): Thalassa-4 sunrise horizon and the hyperspace transition into /universe. */
export function FinalCta() {
  return (
    <RevealSection
      aria-labelledby="cta-title"
      className="relative flex min-h-160 items-center overflow-hidden text-center"
    >
      <div
        aria-hidden
        className="absolute top-[68%] left-1/2 aspect-square w-[160vw] -translate-x-1/2 rounded-full border-t border-signal/50 bg-linear-to-b from-indigo/30 to-canvas to-30% shadow-glow-signal"
      />
      <div className="relative page-container">
        <p className="type-overline text-ink-secondary">
          <span className="text-signal">05</span> — Your mission
        </p>
        <h2 id="cta-title" data-reveal="lines" className="mt-5 type-display-l">
          Your journey
          <br />
          begins here.
        </h2>
        <div data-reveal className="mt-10 flex flex-wrap justify-center gap-3">
          <ButtonLink href={routes.universe} icon={ArrowRightIcon}>
            Enter NEXUS
          </ButtonLink>
          <ButtonLink href={routes.codex} variant="glass" icon={CodexIcon}>
            Read the Codex
          </ButtonLink>
        </div>
      </div>
    </RevealSection>
  );
}
