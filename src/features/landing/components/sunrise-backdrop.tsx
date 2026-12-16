"use client";

import Image from "next/image";
import { useRef } from "react";
import { getEntityArtwork } from "@/shared/config/assets";
import { useReducedMotion } from "@/shared/motion";
import { gsap, useGSAP } from "@/shared/motion/gsap";
import { StarBackdrop } from "./star-backdrop";

/**
 * Horizon of Thalassa-4. Scrolling lifts the planet into view, then the star breaks over its limb.
 * The markup is the finished sunrise.
 */
export function SunriseBackdrop() {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      if (reduced || !root.current) return;
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top 70%",
            end: "bottom bottom",
            scrub: 0.8,
          },
        })
        .from("[data-sun=sky]", { yPercent: 12, duration: 1 }, 0)
        .from("[data-sun=planet]", { y: 180, duration: 0.7, ease: "power1.out" }, 0)
        .from("[data-sun=rim]", { opacity: 0.15, duration: 0.6 }, 0.4)
        .from("[data-sun=star]", { y: 90, scale: 0.4, duration: 0.45, ease: "power1.out" }, 0.5)
        .from("[data-sun=glow]", { opacity: 0, scale: 0.5, duration: 0.5 }, 0.5);
    },
    { scope: root, dependencies: [reduced], revertOnUpdate: true },
  );

  return (
    <div ref={root} aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
      <div data-sun="sky" className="absolute inset-x-0 -inset-y-[12%] mask-t-from-75%">
        <StarBackdrop />
      </div>
      <div className="absolute inset-x-0 top-1/4 bottom-0 bg-radial from-violet/28 to-transparent to-65%" />

      {/* Everything below hangs from the top of the planet's limb. */}
      <div data-sun="planet" className="absolute top-[66%] left-1/2 md:top-[58.5%]">
        <div
          data-sun="glow"
          className="absolute -top-55 left-0 h-110 w-[min(90vw,1100px)] -translate-x-1/2 bg-radial from-[--alpha(var(--nx-aetherion-300)/50%)] via-signal/16 via-35% to-transparent to-70%"
        />
        <div data-sun="star" className="absolute -top-1.5 left-0">
          <div className="absolute size-10 -translate-1/2 rounded-[50%] bg-radial from-ink from-20% to-transparent to-70%" />
          <div className="absolute size-44 -translate-1/2 rounded-[50%] bg-radial from-ink/45 to-transparent to-65%" />
          <div className="absolute h-px w-[min(70vw,760px)] -translate-1/2 bg-linear-to-r from-transparent via-ink/80 to-transparent" />
        </div>
        <div className="absolute top-0 left-0 aspect-square w-[max(160vw,1000px)] -translate-x-1/2 overflow-hidden rounded-[50%] bg-scene">
          {/* The globe fills 79% of the photograph. */}
          <div className="absolute -inset-[13.5%]">
            <Image
              src={getEntityArtwork("thalassa-4").src}
              alt=""
              fill
              sizes="(max-width: 767px) 1280px, 2048px"
              className="object-cover brightness-60"
            />
          </div>
          <div
            data-sun="rim"
            className="absolute inset-0 rounded-[50%] shadow-[inset_0_1.5px_0_var(--nx-aetherion-300),inset_0_24px_70px_-10px_--alpha(var(--nx-aetherion-300)/55%)]"
          />
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-b from-canvas/0 to-scene/85" />
    </div>
  );
}
