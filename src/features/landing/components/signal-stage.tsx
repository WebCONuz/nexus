"use client";

import { useInView } from "motion/react";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { useDiscoveriesStore } from "@/features/discoveries";
import { getAsset } from "@/shared/config/assets";
import { content } from "@/shared/content";
import { messages } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { fmt, formatNumber } from "@/shared/lib/format";
import { useReducedMotion } from "@/shared/motion";
import { gsap, useGSAP } from "@/shared/motion/gsap";
import { GlossaryText, Izoh } from "@/shared/ui";
import { getPeakPosition, Spectrum } from "./spectrum";

const { body, counter, spectrum, timeline } = content.landing.firstSignal;
const texts = messages.landing.signal;

const BOX = { width: 1000, height: 220, top: 14 };
const PEAK_SHARE = spectrum.peakGHz / spectrum.xMaxGHz;
const FREQUENCIES = [0, 100, 200, 300, 400, 500, 600].filter((ghz) => ghz <= spectrum.xMaxGHz);
/** The curve is complete just before the stage lets go, so the final frame can be read. */
const COMPLETE_AT = 0.9;

const clamp = gsap.utils.clamp(0, 1);
const formatKelvin = (kelvin: number) => fmt(kelvin, 3);

/**
 * Measures the cosmic background as the reader scrolls: the thermometer runs up to 2,725 K, the
 * spectrum is drawn and the history advances with it. Large screens hold the stage in place (the
 * `staged` variant); elsewhere it plays while passing. The markup is the finished frame, which is
 * also what reduced motion and no JavaScript show.
 */
export function SignalStage() {
  const track = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  const read = useInView(end, { once: true });
  const markSignalRead = useDiscoveriesStore((state) => state.markSignalRead);

  useEffect(() => {
    if (read) markSignalRead();
  }, [read, markSignalRead]);

  useGSAP(
    () => {
      const root = track.current;
      if (reduced || !root) return;
      const find = (name: string) =>
        root.querySelector<HTMLElement | SVGElement>(`[data-part="${name}"]`);
      const stage = root.querySelector<HTMLElement>('[data-part="stage"]');
      const thermometer = find("counter");
      const curve = find("curve");
      const area = find("area");
      const peakParts = ["peak", "peak-line", "peak-label"].map(find);
      const picture = find("backdrop");
      const events = gsap.utils.toArray<HTMLElement>("[data-event]", root);
      if (curve) curve.style.strokeDasharray = "1";

      const render = (progress: number) => {
        const drawn = clamp(progress / COMPLETE_AT);
        if (thermometer) thermometer.textContent = formatKelvin(drawn * spectrum.temperatureK);
        if (curve) curve.style.strokeDashoffset = String(1 - drawn);
        if (area) area.style.clipPath = `inset(0 ${(1 - drawn) * 100}% 0 0)`;
        for (const part of peakParts) {
          // The dot waits until the curve has passed it.
          if (part) part.style.opacity = String(clamp((drawn - PEAK_SHARE * 1.4) * 8));
        }
        if (stage) stage.dataset.locked = String(drawn === 1);
        // Event n of 4 arrives at 10%, 37%, 63% and 90% of the curve.
        const current = Math.floor((drawn - 0.1) / (0.8 / (events.length - 1)) + 1e-6);
        events.forEach((event, index) => {
          event.dataset.event =
            index < current ? "past" : index === current ? "current" : "pending";
        });
      };

      const isHeld = () => stage !== null && root.offsetHeight - stage.offsetHeight > 1;
      const playhead = { progress: 0 };
      render(0);
      gsap.to(playhead, {
        progress: 1,
        ease: "none",
        onUpdate: () => render(playhead.progress),
        scrollTrigger: {
          trigger: root,
          start: () => (isHeld() ? "top 25%" : "top 65%"),
          end: "bottom bottom",
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
      });
      if (picture) {
        gsap.fromTo(
          picture,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      }
      return () => render(1);
    },
    { scope: track, dependencies: [reduced], revertOnUpdate: true },
  );

  return (
    <div ref={track} className="staged:h-[270svh]">
      <div
        data-part="stage"
        data-locked="true"
        className="group/stage relative isolate flex flex-col justify-center overflow-hidden pt-16 pb-16 staged:sticky staged:top-0 staged:h-svh staged:pt-24 staged:pb-8"
      >
        <div data-part="backdrop" className="absolute inset-x-0 -inset-y-[8%] -z-10">
          <Image
            src={getAsset("cmb").src}
            alt=""
            fill
            sizes="100vw"
            // The map is orange and blue. Cooled and dimmed, it stays behind the text.
            className="object-cover brightness-45 hue-rotate-15 saturate-35"
          />
        </div>
        <div className="absolute inset-0 -z-10 bg-linear-to-b from-canvas via-canvas/30 via-45% to-canvas" />
        <div className="absolute inset-y-0 left-0 -z-10 w-full bg-linear-to-r from-canvas/85 to-canvas/0 md:w-1/2" />

        <div className="page-container grid items-center gap-12 lg:grid-cols-[1fr_minmax(0,460px)]">
          <div>
            <p className="type-overline text-ink-secondary">{counter.label}</p>
            <p className="sr-only">{counter.value}</p>
            <p className="mt-3 flex items-baseline gap-3">
              <span
                aria-hidden
                data-part="counter"
                className="font-mono text-[clamp(56px,8.8vw,128px)] leading-none tracking-tighter tabular-nums transition-[text-shadow] duration-slow group-data-[locked=true]/stage:[text-shadow:0_0_48px_--alpha(var(--accent-signal)/55%)]"
              >
                {formatKelvin(spectrum.temperatureK)}
              </span>
              <span className="type-h4 text-ink-secondary">
                <Izoh term={counter.glossaryTerm}>kelvin</Izoh>
              </span>
            </p>
            <p ref={end} className="mt-6 max-w-120 text-ink-secondary type-body-m">
              <GlossaryText>{body}</GlossaryText>
            </p>
          </div>
          <ol aria-label={texts.timeline} className="space-y-3">
            {timeline.map(({ year, title, text }, index) => (
              <li
                key={year}
                data-event={index === timeline.length - 1 ? "current" : "past"}
                className="group/event glass relative grid grid-cols-[72px_1fr] rounded-lg px-5 py-4 transition-[opacity,translate] duration-slow ease-out data-[event=pending]:translate-x-4 data-[event=pending]:opacity-30"
              >
                <span
                  aria-hidden
                  className="absolute inset-0 rounded-lg border border-signal/70 opacity-0 shadow-glow-signal transition-opacity duration-slow group-data-[event=current]/event:opacity-100"
                />
                <p className="text-ink-muted transition-colors duration-slow type-data-m group-data-[event=current]/event:text-signal">
                  {year}
                </p>
                <div>
                  <h3 className="type-card-title">{title}</h3>
                  <p className="mt-1 text-ink-secondary type-body-s">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <figure
          aria-label={texts.chart(
            formatNumber(spectrum.temperatureK, 3),
            formatNumber(spectrum.peakGHz, 1),
          )}
          className="page-container mt-8 staged:mt-6"
        >
          <div className="relative">
            <Spectrum box={BOX} className="h-32 staged:h-[clamp(100px,20svh,190px)]" />
            <p
              aria-hidden
              data-part="peak-label"
              style={getPeakPosition(BOX)}
              className="absolute -mt-2 ml-4 type-data-s whitespace-nowrap text-signal"
            >
              {texts.peak(formatNumber(spectrum.peakGHz, 1))}
            </p>
          </div>
          <div aria-hidden className="relative mt-2 h-4 type-data-s text-ink-muted">
            {FREQUENCIES.map((ghz, index) => (
              <span
                key={ghz}
                style={{ left: `${(ghz / spectrum.xMaxGHz) * 100}%` }}
                className={cn(
                  "absolute",
                  index === FREQUENCIES.length - 1
                    ? "-translate-x-full"
                    : index > 0 && "-translate-x-1/2",
                  index % 2 === 1 && "max-sm:hidden",
                )}
              >
                {ghz}
              </span>
            ))}
          </div>
          <figcaption className="mt-3 flex flex-wrap justify-between gap-x-6 gap-y-1 type-data-s text-ink-secondary">
            <span>{spectrum.caption}</span>
            <span aria-hidden className="text-ink-muted max-md:hidden">
              {texts.axis}
            </span>
            <span>{spectrum.source}</span>
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
