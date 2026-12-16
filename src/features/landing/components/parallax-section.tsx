"use client";

import { useRef, type ComponentProps } from "react";
import { useMotionPreferences } from "@/shared/motion";
import { gsap, useGSAP } from "@/shared/motion/gsap";

/**
 * Section whose `[data-depth]` layers follow the pointer and drift apart on scroll. The value is
 * the pointer travel in pixels; negative values move against the pointer.
 */
export function ParallaxSection(props: ComponentProps<"section">) {
  const scope = useRef<HTMLElement>(null);
  const { reduced, level } = useMotionPreferences();
  const enabled = !reduced && level !== "minimal";

  useGSAP(
    (_context, contextSafe) => {
      const section = scope.current;
      if (!enabled || !section || !contextSafe) return;

      const layers = gsap.utils.toArray<HTMLElement>("[data-depth]", section).map((element) => ({
        element,
        depth: Number(element.dataset.depth),
      }));
      for (const { element, depth } of layers) {
        gsap.to(element, {
          yPercent: Math.abs(depth) * 0.6,
          ease: "none",
          scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: true },
        });
      }

      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
      const followers = layers.map(({ element, depth }) => ({
        depth,
        x: gsap.quickTo(element, "x", { duration: 1.2, ease: "power3" }),
        y: gsap.quickTo(element, "y", { duration: 1.2, ease: "power3" }),
      }));
      const follow = contextSafe((event: PointerEvent) => {
        const x = event.clientX / window.innerWidth - 0.5;
        const y = event.clientY / window.innerHeight - 0.5;
        for (const follower of followers) {
          follower.x(x * follower.depth);
          follower.y(y * follower.depth);
        }
      });
      section.addEventListener("pointermove", follow);
      return () => section.removeEventListener("pointermove", follow);
    },
    { scope, dependencies: [enabled], revertOnUpdate: true },
  );

  return <section ref={scope} {...props} />;
}
