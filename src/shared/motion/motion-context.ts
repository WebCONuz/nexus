"use client";

import { createContext, use } from "react";

export const motionLevels = ["minimal", "balanced", "cinematic"] as const;
export type MotionLevel = (typeof motionLevels)[number];

export interface MotionPreferences {
  /** True when animation must be replaced with cuts, fades or still images. */
  reduced: boolean;
  level: MotionLevel;
}

export const MotionContext = createContext<MotionPreferences>({
  reduced: false,
  level: "cinematic",
});

export const useMotionPreferences = () => use(MotionContext);

/** Resolved preference: the app setting, or the system setting when the app follows it. */
export const useReducedMotion = () => useMotionPreferences().reduced;
