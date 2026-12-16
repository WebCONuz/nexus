"use client";

import { useId, useRef } from "react";
import { durations, gsapEases, useReducedMotion } from "@/shared/motion";
import { gsap, useGSAP } from "@/shared/motion/gsap";
import { plotPoints, smoothPath } from "./geometry";
import { Callout, ChartTable, Plot, type PlotProps } from "./plot";
import { Scrubber, useScrub } from "./scrubber";

export interface AreaChartProps extends Omit<PlotProps, "children"> {
  /** Names the chart and its table. */
  label: string;
  samples: readonly { label: string; value: number }[];
  /** What a sample label is, such as "Latitude". */
  dimension: string;
  measure: string;
  format: (value: number) => string;
  /** Index of the sample that is marked while nobody points at the chart. */
  rest: number;
}

const toArea = (line: string) => `${line}L100 100L0 100Z`;

/** One series over a continuous axis. A new set of samples morphs out of the old one. */
export function AreaChart({
  label,
  samples,
  dimension,
  measure,
  format,
  domain,
  ticks,
  axisLabels,
  rest,
}: AreaChartProps) {
  const gradient = useId();
  const root = useRef<SVGSVGElement>(null);
  const drawn = useRef<string>(undefined);
  const reduced = useReducedMotion();
  const { index, pick, reset } = useScrub(rest, samples.length);

  const points = plotPoints(
    samples.map(({ value }) => value),
    domain,
  );
  const line = smoothPath(points);

  useGSAP(
    () => {
      const previous = drawn.current;
      drawn.current = line;
      if (reduced || !root.current || !previous || previous === line) return;
      const [area, stroke] = root.current.querySelectorAll("path");
      if (!area || !stroke) return;
      const motion = { duration: durations.slow, ease: gsapEases.inOut };
      gsap.fromTo(
        area,
        { attr: { d: toArea(previous) } },
        { attr: { d: toArea(line) }, ...motion },
      );
      gsap.fromTo(stroke, { attr: { d: previous } }, { attr: { d: line }, ...motion });
    },
    { dependencies: [line, reduced] },
  );

  const sample = samples[index];
  const point = points[index];
  if (!sample || !point) return null;

  return (
    <div className="relative">
      <Plot domain={domain} ticks={ticks} axisLabels={axisLabels}>
        <svg
          ref={root}
          aria-hidden
          data-part="area"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible text-signal"
        >
          <linearGradient id={gradient} x2="0" y2="1">
            <stop stopColor="currentColor" stopOpacity={0.36} />
            <stop offset={1} stopColor="currentColor" stopOpacity={0} />
          </linearGradient>
          <path d={toArea(line)} fill={`url(#${gradient})`} />
          <path
            d={line}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div className="pointer-events-none absolute inset-0">
          <div
            className="absolute bottom-0 w-px bg-ink/25 transition-[height] duration-slow ease-in-out"
            style={{ left: `${point.x}%`, height: `${100 - point.y}%` }}
          />
          <div
            className="absolute size-2.5 -translate-1/2 rounded-full bg-ink ring-2 ring-surface transition-[top] duration-slow ease-in-out"
            style={{ left: `${point.x}%`, top: `${point.y}%` }}
          />
          <Callout
            title={sample.label}
            value={format(sample.value)}
            className="mb-3.5"
            style={{
              left: `${point.x}%`,
              // Slides along its own width, so it never leaves the plot.
              translate: `${-point.x}%`,
              bottom: `${100 - point.y}%`,
            }}
          />
        </div>
        <Scrubber
          label={`${label} by ${dimension.toLowerCase()}`}
          count={samples.length}
          index={index}
          valueText={`${sample.label}, ${format(sample.value)}`}
          onPick={pick}
          onReset={reset}
        />
      </Plot>
      <ChartTable
        caption={label}
        columns={[dimension, measure]}
        rows={samples.map((item) => [item.label, format(item.value)])}
      />
    </div>
  );
}
