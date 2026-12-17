import { HyperspaceLink } from "@/features/hyperspace";
import { routes } from "@/shared/config/routes";
import { content } from "@/shared/content";
import { ClockIcon, PlanetIcon, SignalIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { ButtonLink, GlassPanel, GlossaryText, GlowDot, Izoh, MetaPill } from "@/shared/ui";
import { HeroPlanet } from "../components/hero-planet";
import { ParallaxSection } from "../components/parallax-section";
import { StarBackdrop } from "../components/star-backdrop";
import { MissionBento } from "./mission-bento";

/**
 * Planet box. From `md` up it hangs from the page centre, not from the right edge, so on
 * ultra-wide screens the planet stays next to the headline and grows a little.
 */
const planetBox =
  "absolute -top-6 left-1/2 aspect-square w-[150vw] -translate-x-1/2 md:top-22 md:left-[calc(50%-min(9.2vw,132px))] md:w-[min(65vw,max(940px,min(42vw,1120px)))] md:translate-x-0";

const { hero } = content.landing;
const [temperature = "", state = ""] = hero.eyebrow.split(" · ");
const icons = [PlanetIcon, ClockIcon, SignalIcon];

const rise = "motion-safe:animate-rise";
const delay = (milliseconds: number) => ({ animationDelay: `${milliseconds}ms` });

export function Hero() {
  return (
    <ParallaxSection
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-scene pb-10"
    >
      <div data-depth="-10" className="absolute -inset-8 -z-10">
        <StarBackdrop />
      </div>
      <div className={cn(planetBox, "-z-10")}>
        <div data-part="planet" data-depth="-22" className="relative size-full">
          <HeroPlanet />
        </div>
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 -z-10 hidden w-[calc(50%+280px)] bg-scrim-left opacity-70 md:block" />
      <div className="pointer-events-none absolute inset-x-0 top-56 bottom-0 -z-10 bg-linear-to-b from-canvas/0 to-canvas to-[520px] md:top-155 md:to-[580px]" />
      <PlanetOverlay />

      <div className="pointer-events-none relative mx-auto flex min-h-212 max-w-360 items-end px-6 md:block md:min-h-0 md:px-10 md:pt-40 xl:pt-52">
        <div className="pointer-events-auto max-w-180">
          <div className={rise} style={delay(0)}>
            <MetaPill tone="explored" label={state} value={temperature} />
          </div>
          <h1 id="hero-title" className="mt-6 type-display-xl">
            {hero.title.map((line, index) => (
              <span key={line} className={cn("block", rise)} style={delay(90 * (index + 1))}>
                {index === hero.title.length - 1 ? (
                  <span className="bg-grad-headline bg-clip-text text-transparent">{line}</span>
                ) : (
                  `${line} `
                )}
              </span>
            ))}
          </h1>
          <p
            className={cn("mt-6 max-w-135 text-ink-secondary type-body-l md:max-lg:max-w-85", rise)}
            style={delay(380)}
          >
            <GlossaryText>{hero.lead}</GlossaryText>
          </p>
          <div className={cn("mt-8 flex flex-wrap gap-3", rise)} style={delay(470)}>
            <HyperspaceLink href={routes.universe}>{hero.ctaPrimary}</HyperspaceLink>
            <ButtonLink href="#first-signal" variant="glass" icon={SignalIcon}>
              {hero.ctaSecondary}
            </ButtonLink>
          </div>
        </div>
      </div>

      <div className={cn("relative mt-12 md:mt-18", rise)} style={delay(650)}>
        <MissionBento />
      </div>
    </ParallaxSection>
  );
}

/** Instruments pinned to the planet. They share its box, so they follow it on every screen. */
function PlanetOverlay() {
  const { target, stats } = hero;
  return (
    <div className={cn(planetBox, "pointer-events-none hidden xl:block")}>
      <div data-depth="14" className="relative size-full">
        <svg
          aria-hidden
          viewBox="0 0 900 900"
          className="absolute inset-0 size-full overflow-visible fill-none stroke-signal"
        >
          <ellipse
            cx="450"
            cy="450"
            rx="590"
            ry="180"
            transform="rotate(-14 450 450)"
            pathLength="100"
            strokeDasharray="26 74"
            strokeDashoffset="-63"
            opacity="0.3"
          />
        </svg>

        <GlassPanel
          radius="full"
          className={cn("absolute top-[9%] right-[13%] w-26 py-6", rise)}
          style={delay(800)}
        >
          <dl className="space-y-7">
            {stats.map(({ value, label }, index) => {
              const Icon = icons[index] ?? PlanetIcon;
              return (
                <div key={label} className="flex flex-col items-center px-2 text-center">
                  <Icon className="size-4.5 text-ink-secondary" />
                  <dt className="order-last mt-1.5 type-data-s text-ink-muted uppercase">
                    {label}
                  </dt>
                  <dd className="mt-1.5 whitespace-nowrap type-data-m">{value}</dd>
                </div>
              );
            })}
          </dl>
        </GlassPanel>

        <div className={cn("absolute top-[55%] right-[13%] w-70", rise)} style={delay(1000)}>
          {/* Leader line from the reticle on the surface to the panel. */}
          <svg
            aria-hidden
            viewBox="0 0 130 92"
            className="absolute top-[-52px] right-full h-23 w-32.5 fill-none stroke-signal"
          >
            <path d="M22 22 60 86H130" opacity="0.5" />
            <circle cx="18" cy="18" r="17" opacity="0.4" strokeDasharray="20 6.7" />
            <circle cx="18" cy="18" r="3" className="fill-signal stroke-none" />
          </svg>
          <GlassPanel radius="lg" className="p-5">
            <p className="flex items-center gap-2 type-data-s text-signal">
              <GlowDot tone="new-signal" /> {target.label}
            </p>
            <p className="pointer-events-auto mt-2 type-card-title">
              <Izoh term={target.glossaryTerm}>{target.name}</Izoh>
            </p>
            <p className="mt-2.5 space-y-1 type-data-s text-ink-secondary *:block">
              <span>{target.meta}</span>
              <span>{target.line1}</span>
              <span>{target.line2}</span>
            </p>
          </GlassPanel>
        </div>
      </div>
    </div>
  );
}
