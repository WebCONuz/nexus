"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { messages } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { useSystemSelection } from "./system-selection";

const texts = messages.starSystem.range;
/** Shorter moves are taps, in px. */
const SWIPE = 40;

/** Phones show the inner planets first. A swipe to the left brings in the rest, and back. */
export function OrbitSwipe({ className, children }: { className?: string; children: ReactNode }) {
  const { ranged, selected, setInner } = useSystemSelection();
  const start = useRef<{ x: number; y: number } | null>(null);

  const finish = ({ clientX, clientY }: PointerEvent) => {
    const from = start.current;
    start.current = null;
    if (!from || !ranged || selected) return;
    const x = clientX - from.x;
    if (Math.abs(x) > SWIPE && Math.abs(x) > Math.abs(clientY - from.y)) setInner(x > 0);
  };

  return (
    <div
      data-part="orbits"
      onPointerDown={({ clientX, clientY }) => (start.current = { x: clientX, y: clientY })}
      onPointerUp={finish}
      onPointerCancel={() => (start.current = null)}
      className={className}
    >
      {children}
    </div>
  );
}

/** The same choice as the swipe, for everyone who cannot swipe. */
export function OrbitRangeDots() {
  const { inner, setInner } = useSystemSelection();
  return (
    <div role="group" aria-label={texts.label} className="pointer-events-auto flex">
      {[true, false].map((value) => (
        <button
          key={String(value)}
          type="button"
          aria-label={value ? texts.inner : texts.all}
          aria-pressed={inner === value}
          onClick={() => setInner(value)}
          className="group flex size-8 items-center justify-center"
        >
          <span
            className={cn(
              "h-1.5 rounded-full transition-all duration-base",
              inner === value ? "w-5 bg-signal" : "w-1.5 bg-ink/30 group-hover:bg-ink/60",
            )}
          />
        </button>
      ))}
    </div>
  );
}
