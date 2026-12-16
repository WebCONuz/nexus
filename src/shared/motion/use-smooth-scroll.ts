"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "./gsap";

/**
 * Runs Lenis on GSAP's ticker, so smooth scroll, ScrollTrigger and timelines share one RAF loop.
 * Scrollable panels opt out with `data-lenis-prevent`.
 */
export function useSmoothScroll(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;

    const lenis = new Lenis({ autoRaf: false, anchors: true });
    const tick = (seconds: number) => lenis.raf(seconds * 1000);

    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
    };
  }, [enabled]);
}
