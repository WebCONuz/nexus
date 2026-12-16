import { HyperspaceLink } from "@/features/hyperspace";
import { routes } from "@/shared/config/routes";
import { CodexIcon } from "@/shared/icons";
import { RevealSection } from "@/shared/motion";
import { ButtonLink } from "@/shared/ui";
import { SunriseBackdrop } from "../components/sunrise-backdrop";

export function FinalCta() {
  return (
    <RevealSection
      aria-labelledby="cta-title"
      className="relative isolate h-205 text-center md:h-240"
    >
      <SunriseBackdrop />
      <div className="page-container pt-24 md:pt-35">
        <p className="flex items-center justify-center gap-4 type-overline text-ink-secondary">
          <span className="text-signal">05</span>
          <span aria-hidden className="h-px w-12 bg-signal/60" />
          Your mission
        </p>
        <h2
          id="cta-title"
          data-reveal="lines"
          className="mt-6 type-display-l lg:text-[100px] lg:leading-none"
        >
          Your journey
          <br />
          begins here.
        </h2>
        <p data-reveal className="mt-6 text-ink-secondary type-body-l">
          Receive your Explorer credentials and step through the gateway.
        </p>
        <div data-reveal className="mt-7 flex flex-wrap justify-center gap-3">
          <HyperspaceLink href={routes.universe}>Enter NEXUS</HyperspaceLink>
          <ButtonLink href={routes.codex} variant="glass" icon={CodexIcon}>
            Read the Codex
          </ButtonLink>
        </div>
      </div>
    </RevealSection>
  );
}
