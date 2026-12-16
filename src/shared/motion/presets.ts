import type { Transition } from "motion/react";

/**
 * JavaScript twins of the motion tokens in design/tokens.css, in seconds.
 * presets.test.ts compares them with the CSS file.
 */
export const durations = { fast: 0.15, base: 0.25, slow: 0.45, camera: 1.4 } as const;
export const stagger = 0.08;
/** The NX-0001 pulse. */
export const signalPeriod = 41;

type Bezier = [number, number, number, number];
export const easings = {
  out: [0.16, 1, 0.3, 1] as Bezier,
  inOut: [0.65, 0, 0.35, 1] as Bezier,
  standard: [0.2, 0, 0, 1] as Bezier,
} as const;

/** GSAP's names for the same curves. */
export const gsapEases = { out: "expo.out", inOut: "power3.inOut" } as const;

export const transitions = {
  fast: { duration: durations.fast, ease: easings.standard },
  base: { duration: durations.base, ease: easings.standard },
  panel: { duration: durations.slow, ease: easings.out },
} as const satisfies Record<string, Transition>;

export const springs = {
  panel: { type: "spring", stiffness: 380, damping: 38 },
  pop: { type: "spring", stiffness: 500, damping: 18 },
} as const satisfies Record<string, Transition>;
