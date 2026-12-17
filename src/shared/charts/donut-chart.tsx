"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { formatPercent } from "@/shared/lib/format";
import { ringArcs } from "./geometry";
import type { Share } from "./share";

const RADIUS = 45;
const THICKNESS = 9;
/** Gap between arcs, in percent of the ring. About 2 px at the drawn size. */
const GAP = 0.45;
/** 2.5° of the ring, so that the traces of a gas can still be seen. */
const MINIMUM = 0.7;

export interface DonutChartProps {
  label: string;
  shares: readonly Share[];
  /** Shown in the ring while no share is highlighted. */
  children: ReactNode;
}

/** Ring with a list of every share, so no value depends on colour or on hovering. */
export function DonutChart({ label, shares, children }: DonutChartProps) {
  const [active, setActive] = useState<string>();
  const arcs = ringArcs(
    shares.map(({ value }) => value),
    GAP,
    MINIMUM,
  );
  const highlighted = shares.find(({ name }) => name === active);

  return (
    <div className="flex flex-col items-center gap-x-10 gap-y-7 sm:flex-row">
      <div aria-hidden className="relative size-46 shrink-0">
        <svg data-part="ring" viewBox="0 0 100 100" className="size-full -rotate-90">
          {shares.map(({ name, colour }, index) => {
            const arc = arcs[index];
            if (!arc) return null;
            return (
              <circle
                key={name}
                cx={50}
                cy={50}
                r={RADIUS}
                pathLength={100}
                fill="none"
                strokeWidth={THICKNESS}
                onPointerEnter={() => setActive(name)}
                onPointerLeave={() => setActive(undefined)}
                className={cn(
                  "pointer-events-[stroke] transition-[stroke-dasharray,stroke-dashoffset,opacity] duration-slow ease-in-out",
                  highlighted && name !== active && "opacity-30",
                )}
                style={{
                  stroke: colour,
                  strokeDasharray: `${arc.length} 100`,
                  strokeDashoffset: -arc.start,
                }}
              />
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          {highlighted ? (
            <>
              <p className="font-mono text-[26px] leading-8 tracking-tight">
                {formatPercent(highlighted.value)}
              </p>
              <p className="type-data-s text-ink-muted">{highlighted.symbol ?? highlighted.name}</p>
            </>
          ) : (
            children
          )}
        </div>
      </div>
      <ul aria-label={label} className="w-full min-w-0 flex-1">
        {shares.map(({ name, value, colour, symbol }) => (
          <li
            key={name}
            onPointerEnter={() => setActive(name)}
            onPointerLeave={() => setActive(undefined)}
            className={cn(
              "grid grid-cols-[auto_1fr_2.25rem_3.25rem] items-center gap-x-3 py-2 transition-opacity duration-base",
              highlighted && name !== active && "opacity-50",
            )}
          >
            <span aria-hidden className="size-2.5 rounded-[3px]" style={{ background: colour }} />
            <span className="text-ink-secondary type-body-s">{name}</span>
            <span className="type-data-s text-ink-muted">{symbol}</span>
            <span className="text-right tabular-nums type-data-m">{formatPercent(value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
