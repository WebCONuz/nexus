"use client";

import Image from "next/image";
import { useRef } from "react";
import { signalTimeline } from "@/entities/explorer";
import { getAsset } from "@/shared/config/assets";
import { signalPeriod, useReducedMotion } from "@/shared/motion";
import { gsap, useGSAP } from "@/shared/motion/gsap";
import { signalFacts } from "../model/mission";
import { pulse, tracePath, waveY } from "../model/signal-wave";

const BOX = { width: 1440, height: 140, inset: 4 };
const PULSE_PATH = tracePath(pulse, BOX, 720);
/** The signal locks just before the stage lets go, so the final frame can be read. */
const LOCK_AT = 0.9;

const clamp = gsap.utils.clamp(0, 1);

/**
 * Receives NX-0001 as the reader scrolls: the counter runs to 41 seconds, the pulse is drawn and
 * the timeline advances with it. Large screens hold the stage in place (the `staged` variant);
 * elsewhere it plays while passing. The markup is the finished frame, which is also what reduced
 * motion and no JavaScript show.
 */
export function SignalStage() {
  const track = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      const root = track.current;
      if (reduced || !root) return;
      const find = (name: string) => root.querySelector<HTMLElement>(`[data-part="${name}"]`);
      const stage = find("stage");
      const counter = find("counter");
      const drawn = find("drawn");
      const head = find("head");
      const backdrop = find("backdrop");
      const events = gsap.utils.toArray<HTMLElement>("[data-event]", root);

      const render = (progress: number) => {
        const received = clamp(progress / LOCK_AT);
        if (counter) {
          counter.textContent = `${(received * signalPeriod).toFixed(3).padStart(6, "0")}s`;
        }
        if (drawn) drawn.style.clipPath = `inset(-20% ${(1 - received) * 100}% -20% 0)`;
        if (head) {
          head.style.left = `${received * 100}%`;
          head.style.top = `${(waveY(pulse(received), BOX) / BOX.height) * 100}%`;
        }
        if (stage) stage.dataset.locked = String(received === 1);
        // Event n of 4 arrives at 10%, 37%, 63% and 90% of the pulse.
        const current = Math.floor((received - 0.1) / (0.8 / (events.length - 1)) + 1e-6);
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
      if (backdrop) {
        gsap.fromTo(
          backdrop,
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
            src={getAsset("cliffs").src}
            alt=""
            fill
            sizes="100vw"
            className="object-cover brightness-70"
          />
        </div>
        <div className="absolute inset-0 -z-10 bg-linear-to-b from-canvas via-canvas/20 via-45% to-canvas" />
        <div className="absolute inset-y-0 left-0 -z-10 w-full bg-linear-to-r from-canvas/85 to-canvas/0 md:w-1/2" />

        <div className="page-container grid items-center gap-12 lg:grid-cols-[1fr_minmax(0,460px)]">
          <div>
            <p className="type-overline text-ink-secondary">Repeating every</p>
            <p className="sr-only">{signalPeriod} seconds</p>
            <p
              aria-hidden
              data-part="counter"
              className="mt-3 font-mono text-[clamp(56px,8.8vw,128px)] leading-none tracking-tighter tabular-nums transition-[text-shadow] duration-slow group-data-[locked=true]/stage:[text-shadow:0_0_48px_--alpha(var(--accent-signal)/55%)]"
            >
              {signalFacts.periodSeconds}s
            </p>
            <p className="mt-6 max-w-105 text-ink-secondary type-body-m">
              The Kepler-Vane Array was listening for nothing in particular. What it heard was a
              structured pulse on the hydrogen line, carrying coordinates to a region no instrument
              had resolved.
            </p>
          </div>
          <ol className="space-y-3">
            {signalTimeline.map((event, index) => (
              <li
                key={event.cycle}
                data-event={index === signalTimeline.length - 1 ? "current" : "past"}
                className="group/event glass relative grid grid-cols-[84px_1fr] rounded-lg px-5 py-4.5 transition-[opacity,translate] duration-slow ease-out data-[event=pending]:translate-x-4 data-[event=pending]:opacity-30"
              >
                <span
                  aria-hidden
                  className="absolute inset-0 rounded-lg border border-signal/70 opacity-0 shadow-glow-signal transition-opacity duration-slow group-data-[event=current]/event:opacity-100"
                />
                <p className="type-data-s text-ink-muted transition-colors duration-slow group-data-[event=current]/event:text-signal">
                  CYCLE
                  <br />
                  {event.cycle}
                </p>
                <div>
                  <h3 className="type-card-title">{event.title}</h3>
                  <p className="mt-1 text-ink-secondary type-body-s">{event.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div
          aria-hidden
          className="relative mt-8 h-24 staged:mt-4 staged:h-[clamp(90px,15svh,140px)]"
        >
          <Trace className="opacity-20" />
          <div data-part="drawn" className="absolute inset-0">
            <Trace className="drop-shadow-[0_0_8px_var(--accent-signal)]" />
          </div>
          <span
            data-part="head"
            className="absolute top-1/2 left-full size-2 -translate-1/2 rounded-full bg-ink shadow-[0_0_14px_4px_var(--accent-signal)] transition-opacity duration-slow group-data-[locked=true]/stage:opacity-0"
          />
        </div>
        <ul className="page-container mt-4 flex justify-between gap-4 type-data-s text-ink-secondary">
          <li>T−{signalFacts.periodSeconds}</li>
          <li className="max-md:hidden">{signalFacts.frequencyGHz} 405 GHz · HYDROGEN LINE</li>
          <li className="max-lg:hidden">SNR 38.2 dB</li>
          <li className="transition-colors duration-slow group-data-[locked=true]/stage:text-signal max-sm:hidden">
            PHASE-LOCKED · NX-0001
          </li>
          <li>T+00.000</li>
        </ul>
      </div>
    </div>
  );
}

function Trace({ className }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${BOX.width} ${BOX.height}`}
      preserveAspectRatio="none"
      className={`absolute inset-0 size-full overflow-visible ${className ?? ""}`}
    >
      <path
        d={PULSE_PATH}
        vectorEffect="non-scaling-stroke"
        className="fill-none stroke-signal"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </svg>
  );
}
