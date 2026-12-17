"use client";

import { useRef } from "react";
import { gsapEases, useReducedMotion } from "@/shared/motion";
import { gsap, useGSAP } from "@/shared/motion/gsap";
import { countFigure, performanceFigures } from "../model/instrument";

/** Figures that count up once when they scroll into view. */
export function PerformanceStrip() {
  const root = useRef<HTMLDListElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      if (reduced || !root.current) return;
      const outputs = gsap.utils.toArray<HTMLElement>("[data-figure]", root.current);
      const render = (progress: number) =>
        performanceFigures.forEach(({ text }, index) => {
          const output = outputs[index];
          if (output) output.textContent = countFigure(text, progress);
        });

      const count = { progress: 0 };
      render(0);
      gsap.to(count, {
        progress: 1,
        duration: 1.6,
        ease: gsapEases.out,
        onUpdate: () => render(count.progress),
        scrollTrigger: { trigger: root.current, start: "top 92%", once: true },
      });
      return () => render(1);
    },
    { scope: root, dependencies: [reduced], revertOnUpdate: true },
  );

  return (
    <dl
      ref={root}
      className="mt-20 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-line-subtle pt-8 lg:grid-cols-4"
    >
      {performanceFigures.map(({ text, label }) => (
        <div key={label} className="flex flex-col-reverse justify-end">
          <dt className="mt-1.5 type-data-s text-ink-muted">{label}</dt>
          <dd>
            <span className="sr-only">{text}</span>
            <span
              aria-hidden
              data-figure
              className="font-mono text-[28px] leading-9.5 tracking-tight tabular-nums md:text-[32px]"
            >
              {text}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
