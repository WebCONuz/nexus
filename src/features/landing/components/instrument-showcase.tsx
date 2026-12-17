"use client";

import { useInView } from "motion/react";
import Link from "next/link";
import { useRef, useState } from "react";
import { routes } from "@/shared/config/routes";
import { messages } from "@/shared/i18n";
import { ArrowRightIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { useReducedMotion } from "@/shared/motion";
import { gsap, useGSAP } from "@/shared/motion/gsap";
import { capabilities, nextMode, type InstrumentMode } from "../model/instrument";
import { InstrumentWindow } from "./instrument-window";

/**
 * The window tilts towards the reader and lies flat once it is centred. The list next to it drives
 * the window, and plays through by itself until the reader picks an item.
 */
export function InstrumentShowcase() {
  const root = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(root, { amount: 0.4 });
  const [mode, setMode] = useState<InstrumentMode>("universe");
  const [autoplay, setAutoplay] = useState(true);
  const playing = autoplay && !reduced;

  useGSAP(
    () => {
      if (reduced || !tilt.current) return;
      gsap.fromTo(
        tilt.current,
        { rotateX: 30, rotateY: -20, rotateZ: 9, scale: 0.9, "--lift": 70 },
        {
          rotateX: 0,
          rotateY: 0,
          rotateZ: 0,
          scale: 1,
          "--lift": 0,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top 95%",
            end: "center 52%",
            scrub: 0.6,
          },
        },
      );
    },
    { dependencies: [reduced], revertOnUpdate: true },
  );

  return (
    <div ref={root} className="mt-14 grid items-center gap-x-12 gap-y-10 lg:grid-cols-[1fr_280px]">
      <div className="relative perspective-[1500px]">
        <div className="absolute -inset-x-[12%] -inset-y-[18%] -z-10 bg-radial from-indigo/45 to-transparent to-65%" />
        <div ref={tilt} className="relative transform-3d">
          <InstrumentWindow mode={mode} />
        </div>
        <Link
          href={routes.universe}
          className="group absolute inset-0 rounded-xl focus-visible:outline-offset-4"
        >
          <span className="absolute bottom-0 left-1/2 flex -translate-x-1/2 translate-y-1/2 items-center gap-2.5 rounded-full bg-ink px-5 py-3 type-button whitespace-nowrap text-ink-inverse opacity-0 shadow-glow-light transition-opacity duration-base group-hover:opacity-100 group-focus-visible:opacity-100">
            {messages.landing.instrument.open} <ArrowRightIcon />
          </span>
        </Link>
      </div>

      <ul className="sm:max-lg:grid sm:max-lg:grid-cols-2 sm:max-lg:gap-x-8">
        {capabilities.map((capability, index) => {
          const active = capability.mode === mode;
          return (
            <li key={capability.mode} className="relative border-t border-line-subtle">
              {active && (
                <span
                  // Runs once per item. Its end moves the window to the next mode.
                  key={playing ? "playing" : "held"}
                  onAnimationEnd={playing ? () => setMode(nextMode(mode)) : undefined}
                  className={cn(
                    "absolute inset-x-0 -top-px h-px origin-left bg-signal",
                    playing && "animate-fill",
                    playing && !inView && "paused",
                  )}
                />
              )}
              <button
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setAutoplay(false);
                  setMode(capability.mode);
                }}
                className={cn(
                  "w-full rounded-sm py-5 text-left transition-opacity duration-slow",
                  !active && "opacity-75 hover:opacity-100",
                )}
              >
                <span className="flex items-baseline gap-3">
                  <span aria-hidden className="type-data-s text-signal">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="type-card-title">{capability.title}</span>
                </span>
                <span className="mt-1.5 block text-ink-secondary type-body-s">
                  {capability.description}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
