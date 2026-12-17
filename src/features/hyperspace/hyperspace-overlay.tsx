"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { messages } from "@/shared/i18n";
import { gsap } from "@/shared/motion/gsap";
import { useHyperspaceStore } from "./store";
import { WarpField } from "./warp-field";

const ACCELERATION = 1.15;
const ARRIVAL = 0.9;
/** If the next page never comes, give the current one back. */
const TIMEOUT = 8;
const MAX_DPR = 1.5;

/** Mounted once at the root, so a jump outlives the page it started from. */
export function HyperspaceOverlay() {
  const destination = useHyperspaceStore((state) => state.destination);
  return destination ? <Jump destination={destination} /> : null;
}

function Jump({ destination }: { destination: string }) {
  const overlay = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const speed = useRef({ value: 0 });
  const [departed, setDeparted] = useState(false);
  const router = useRouter();
  const arrived = usePathname() === destination;
  const finish = useHyperspaceStore((state) => state.arrive);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio, MAX_DPR);
    element.width = width * dpr;
    element.height = height * dpr;
    context.scale(dpr, dpr);

    const tokens = getComputedStyle(document.documentElement);
    const token = (name: string) => tokens.getPropertyValue(name).trim();
    const field = new WarpField([
      token("--nx-text-100"),
      token("--nx-aetherion-300"),
      token("--nx-nebula-violet"),
    ]);
    const draw = (_time: number, deltaMs: number) =>
      field.draw(context, width, height, speed.current.value, Math.min(deltaMs, 50) / 1000);
    gsap.ticker.add(draw);
    return () => gsap.ticker.remove(draw);
  }, []);

  useEffect(() => {
    const timeline = gsap
      .timeline()
      .fromTo(overlay.current, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power1.out" })
      .to(speed.current, { value: 1, duration: ACCELERATION, ease: "power3.in" }, 0)
      .to(flash.current, { opacity: 1, duration: 0.3, ease: "power2.in" }, ACCELERATION - 0.3)
      .call(() => {
        setDeparted(true);
        router.push(destination);
      });
    const timeout = gsap.delayedCall(TIMEOUT, finish);
    return () => {
      timeline.kill();
      timeout.kill();
    };
  }, [destination, finish, router]);

  useEffect(() => {
    if (!departed || !arrived) return;
    const timeline = gsap
      .timeline({ onComplete: finish })
      .to(flash.current, { opacity: 0, duration: ARRIVAL * 0.6, ease: "power2.out" })
      .to(speed.current, { value: 0, duration: ARRIVAL, ease: "power3.out" }, 0)
      .to(overlay.current, { opacity: 0, duration: ARRIVAL * 0.7, ease: "power1.inOut" }, 0.35);
    return () => {
      timeline.kill();
    };
  }, [arrived, departed, finish]);

  return (
    <div ref={overlay} data-part="hyperspace" className="fixed inset-0 z-100 bg-scene opacity-0">
      <p role="status" className="sr-only">
        {messages.shell.jump}
      </p>
      <canvas ref={canvas} aria-hidden className="size-full" />
      <div
        ref={flash}
        aria-hidden
        className="absolute inset-0 bg-radial from-[var(--nx-aetherion-300)] via-azure/70 via-40% to-scene/0 to-75% opacity-0"
      />
    </div>
  );
}
