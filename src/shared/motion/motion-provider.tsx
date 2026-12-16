"use client";

import { MotionConfig } from "motion/react";
import { useEffect, useMemo, type ReactNode } from "react";
import { transitions } from "./presets";
import { MotionContext, type MotionPreferences } from "./motion-context";
import { useSmoothScroll } from "./use-smooth-scroll";

interface MotionProviderProps extends MotionPreferences {
  children: ReactNode;
}

/**
 * Single entry point for motion preferences. `shared` cannot read the settings store, so the app
 * layer passes the resolved values in.
 */
export function MotionProvider({ reduced, level, children }: MotionProviderProps) {
  const value = useMemo(() => ({ reduced, level }), [reduced, level]);

  useEffect(() => {
    document.documentElement.dataset.reducedMotion = String(reduced);
  }, [reduced]);

  useSmoothScroll(!reduced);

  return (
    <MotionContext value={value}>
      <MotionConfig reducedMotion={reduced ? "always" : "never"} transition={transitions.base}>
        {children}
      </MotionConfig>
    </MotionContext>
  );
}
