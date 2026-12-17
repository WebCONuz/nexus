"use client";

import { useRef, type RefObject } from "react";
import { gsap, SplitText, useGSAP } from "./gsap";
import { useReducedMotion } from "./motion-context";
import { gsapEases, stagger } from "./presets";

interface SectionRevealOptions {
  /** ScrollTrigger start position. */
  start?: string;
}

/**
 * Reveals a section once, when it scrolls into view:
 * - `[data-reveal="lines"]` splits into lines that rise one after another
 * - `[data-reveal]` fades up, staggered in document order
 *
 * Content is visible without JavaScript and under reduced motion. It fades with opacity, never
 * visibility, so it can be reached with the keyboard before it has been scrolled to.
 */
export function useSectionReveal<T extends HTMLElement>({
  start = "top 75%",
}: SectionRevealOptions = {}): RefObject<T | null> {
  const scope = useRef<T>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      if (reduced || !scope.current) return;
      const scrollTrigger = { trigger: scope.current, start, once: true };
      const select = gsap.utils.selector(scope);

      const blocks = select('[data-reveal]:not([data-reveal="lines"])');
      if (blocks.length > 0) {
        gsap.from(blocks, {
          y: 24,
          opacity: 0,
          duration: 0.8,
          ease: gsapEases.out,
          stagger,
          scrollTrigger,
        });
      }

      for (const heading of select('[data-reveal="lines"]')) {
        SplitText.create(heading, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          // Whole lines need no aria-label, which ARIA does not allow on a span anyway.
          aria: "none",
          onSplit: (split) =>
            gsap.from(split.lines, {
              y: 40,
              opacity: 0,
              duration: 0.9,
              ease: gsapEases.out,
              stagger,
              scrollTrigger,
              // The line masks clip descenders, so the original markup comes back at the end.
              onComplete: () => split.revert(),
            }),
        });
      }
    },
    { scope, dependencies: [reduced, start], revertOnUpdate: true },
  );

  return scope;
}
