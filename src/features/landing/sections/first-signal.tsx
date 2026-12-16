import Image from "next/image";
import { signalTimeline } from "@/entities/explorer";
import { getAsset } from "@/shared/config/assets";
import { RevealSection, signalPeriod } from "@/shared/motion";
import { SectionHeader } from "@/shared/ui";

/** TODO(landing): pinned counter, scroll-drawn waveform and backdrop parallax. */
export function FirstSignal() {
  return (
    <RevealSection
      id="first-signal"
      aria-labelledby="first-signal-title"
      className="relative isolate scroll-mt-10 overflow-hidden py-30"
    >
      <div className="absolute inset-x-0 top-1/4 bottom-0 -z-10 mask-y-from-60% mask-y-to-100%">
        <Image
          src={getAsset("cliffs").src}
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-45"
        />
      </div>
      <div className="page-container">
        <SectionHeader
          id="first-signal-title"
          size="h1"
          index="01"
          overline="The first signal"
          title={
            <span data-reveal="lines" className="block max-w-270">
              In cycle 2291, a message arrived{" "}
              <span className="text-ink-muted">that no one had sent.</span>
            </span>
          }
        />
        <div className="mt-24 grid gap-14 lg:grid-cols-2">
          <div data-reveal>
            <p className="type-overline text-ink-secondary">Repeating every</p>
            <p className="mt-2 font-mono text-[clamp(64px,10vw,128px)] leading-none tracking-tighter">
              {signalPeriod}.000s
            </p>
            <p className="mt-6 max-w-100 text-ink-secondary type-body-m">
              The Kepler-Vane Array was listening for nothing in particular. What it heard was a
              structured pulse on the hydrogen line, carrying coordinates to a region no instrument
              had resolved.
            </p>
          </div>
          <ol className="space-y-3">
            {signalTimeline.map((event) => (
              <li
                key={event.cycle}
                data-reveal
                className="glass relative grid grid-cols-[84px_1fr] rounded-lg p-5"
              >
                <p className="type-data-s text-ink-muted">CYCLE {event.cycle}</p>
                <div>
                  <h3 className="type-card-title">{event.title}</h3>
                  <p className="mt-1 text-ink-secondary type-body-s">{event.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </RevealSection>
  );
}
