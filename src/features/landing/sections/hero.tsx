import { getPlanetById } from "@/entities/planet";
import { AetherionPrimeVisual } from "@/features/planet";
import { routes } from "@/shared/config/routes";
import { ArrowRightIcon, SignalIcon } from "@/shared/icons";
import { formatCoordinates } from "@/shared/lib/format";
import { ButtonLink, GlassPanel, GlowDot, MetaPill } from "@/shared/ui";

export function Hero() {
  const target = getPlanetById("aetherion-prime");
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-225 items-end overflow-hidden bg-scene pb-20 md:items-center md:pb-0"
    >
      <div className="absolute -top-6 left-1/2 -z-10 aspect-square w-[150vw] -translate-x-1/2 md:top-7 md:-right-[9vw] md:left-auto md:w-[min(65vw,940px)] md:translate-x-0">
        <AetherionPrimeVisual />
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 -z-10 hidden w-2/3 bg-scrim-left opacity-70 md:block" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-3/4 bg-scrim-bottom md:h-60" />

      <div className="page-container">
        <div className="max-w-180">
          <MetaPill tone="explored" label="System status" value="SIGNAL NX-0001 · LOCKED" />
          <h1 id="hero-title" className="mt-6 type-display-xl">
            Beyond the Known{" "}
            <span className="bg-grad-headline bg-clip-text text-transparent">Universe.</span>
          </h1>
          <p className="mt-6 max-w-120 text-ink-secondary type-body-l">
            Enter NEXUS — a region of space revealed by a single cosmic signal. Navigate four living
            galaxies in real-time 3D, study thousands of celestial objects and build your own
            archive of discoveries.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href={routes.universe} icon={ArrowRightIcon}>
              Begin exploration
            </ButtonLink>
            <ButtonLink href="#first-signal" variant="glass" icon={SignalIcon}>
              Discover the signal
            </ButtonLink>
          </div>
        </div>
      </div>

      {target?.coordinates && (
        <GlassPanel
          radius="lg"
          className="absolute right-[4vw] bottom-60 hidden px-5 py-4 xl:block"
        >
          <p className="flex items-center gap-2 type-data-s text-signal">
            <GlowDot tone="new-signal" /> TARGET LOCKED
          </p>
          <p className="mt-2 type-card-title">{target.name}</p>
          <p className="mt-1 type-data-s text-ink-muted">{formatCoordinates(target.coordinates)}</p>
        </GlassPanel>
      )}
      {/* TODO(landing): mission bento with waveform and radar, side metrics, pointer parallax. */}
    </section>
  );
}
