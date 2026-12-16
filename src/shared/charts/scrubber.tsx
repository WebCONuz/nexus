"use client";

import { useState } from "react";

/** The selected sample. Pointing at another one is temporary, and `rest` comes back afterwards. */
export function useScrub(rest: number, count: number) {
  const [picked, setPicked] = useState<number>();
  const index = Math.min(picked ?? rest, count - 1);
  return { index, pick: setPicked, reset: () => setPicked(undefined) };
}

export interface ScrubberProps {
  label: string;
  count: number;
  index: number;
  valueText: string;
  onPick: (index: number) => void;
  onReset: () => void;
  /** Space outside the first and last sample, in percent. Half a column for bars. */
  inset?: number;
}

/**
 * Invisible range input over a plot. Arrow keys and dragging come from the browser, and the mouse
 * only has to hover. The thumb is 1 px wide so that its position matches the plot.
 */
export function Scrubber({
  label,
  count,
  index,
  valueText,
  onPick,
  onReset,
  inset = 0,
}: ScrubberProps) {
  return (
    <div
      className="absolute inset-0 z-20"
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse" || event.buttons !== 0) return;
        const box = event.currentTarget.getBoundingClientRect();
        const percent = ((event.clientX - box.left) / box.width) * 100;
        const position = (percent - inset) / (100 - 2 * inset);
        onPick(Math.min(count - 1, Math.max(0, Math.round(position * (count - 1)))));
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") onReset();
      }}
    >
      <input
        type="range"
        aria-label={label}
        aria-valuetext={valueText}
        min={0}
        max={count - 1}
        value={index}
        onChange={(event) => onPick(event.currentTarget.valueAsNumber)}
        onBlur={onReset}
        className="absolute inset-y-0 h-full cursor-crosshair touch-pan-y appearance-none opacity-0 [&::-moz-range-thumb]:w-px [&::-moz-range-thumb]:border-0 [&::-webkit-slider-thumb]:h-full [&::-webkit-slider-thumb]:w-px [&::-webkit-slider-thumb]:appearance-none"
        style={{ left: `${inset}%`, width: `${100 - 2 * inset}%` }}
      />
    </div>
  );
}
