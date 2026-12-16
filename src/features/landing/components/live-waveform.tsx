"use client";

import { useInView } from "motion/react";
import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/shared/motion";
import { gsap } from "@/shared/motion/gsap";
import { liveSignal, tracePath, waveY } from "../model/signal-wave";

const BOX = { width: 280, height: 96, inset: 6 };
const SAMPLES = 160;

/** Receiver trace that runs while it is on screen. */
export function LiveWaveform() {
  const svg = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);
  const head = useRef<SVGCircleElement>(null);
  const inView = useInView(svg);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!inView || reduced) return;
    const draw = (seconds: number) => {
      const wave = liveSignal(seconds);
      path.current?.setAttribute("d", tracePath(wave, BOX, SAMPLES));
      head.current?.setAttribute("cy", String(waveY(wave(1), BOX)));
    };
    gsap.ticker.add(draw);
    return () => gsap.ticker.remove(draw);
  }, [inView, reduced]);

  const still = liveSignal(0);
  return (
    <svg
      ref={svg}
      aria-hidden
      viewBox={`0 0 ${BOX.width + 6} ${BOX.height}`}
      className="h-24 w-full overflow-visible text-signal"
    >
      <linearGradient id="live-waveform" gradientUnits="userSpaceOnUse" x2={BOX.width}>
        <stop stopColor="currentColor" stopOpacity={0.15} />
        <stop offset={0.8} stopColor="currentColor" />
        <stop offset={1} stopColor="var(--text-primary)" />
      </linearGradient>
      <path
        ref={path}
        d={tracePath(still, BOX, SAMPLES)}
        fill="none"
        stroke="url(#live-waveform)"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <circle ref={head} cx={BOX.width} cy={waveY(still(1), BOX)} r={3} className="fill-ink" />
    </svg>
  );
}
