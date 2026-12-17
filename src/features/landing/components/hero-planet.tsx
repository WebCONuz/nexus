"use client";

import { useEffect, useState } from "react";
import { PlanetStill, PlanetVisual } from "@/features/planet";
import { useMediaQuery } from "@/shared/hooks";

const GESTURES = ["pointerdown", "scroll", "keydown"] as const;

/**
 * The planet behind the headline. On phones it stays a photograph until the first gesture: the
 * 3D scene takes 1.5 MB and the GPU, which a visitor who only glances at the page should not pay.
 */
export function HeroPlanet() {
  const touch = useMediaQuery("(pointer: coarse)");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!touch || touched) return;
    const controller = new AbortController();
    for (const gesture of GESTURES) {
      window.addEventListener(gesture, () => setTouched(true), {
        passive: true,
        signal: controller.signal,
      });
    }
    return () => controller.abort();
  }, [touch, touched]);

  return touch && !touched ? <PlanetStill /> : <PlanetVisual />;
}
