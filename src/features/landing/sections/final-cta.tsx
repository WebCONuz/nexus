import { HyperspaceLink } from "@/features/hyperspace";
import { routes } from "@/shared/config/routes";
import { content } from "@/shared/content";
import { CodexIcon } from "@/shared/icons";
import { RevealSection } from "@/shared/motion";
import { ButtonLink, Multiline } from "@/shared/ui";
import { SunriseBackdrop } from "../components/sunrise-backdrop";

const { overline, title, lead, ctaPrimary, ctaSecondary } = content.landing.finalCta;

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
          {overline}
        </p>
        <h2
          id="cta-title"
          data-reveal="lines"
          className="mt-6 type-display-l lg:text-[88px] lg:leading-none"
        >
          <Multiline>{title}</Multiline>
        </h2>
        <p data-reveal className="mx-auto mt-6 max-w-160 text-ink-secondary type-body-l">
          {lead}
        </p>
        <div data-reveal className="mt-7 flex flex-wrap justify-center gap-3">
          <HyperspaceLink href={routes.universe}>{ctaPrimary}</HyperspaceLink>
          <ButtonLink href={routes.encyclopedia} variant="glass" icon={CodexIcon}>
            {ctaSecondary}
          </ButtonLink>
        </div>
      </div>
    </RevealSection>
  );
}
