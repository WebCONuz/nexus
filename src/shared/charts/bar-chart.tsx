"use client";

import { cn } from "@/shared/lib/cn";
import { toPercent } from "./geometry";
import { Callout, ChartTable, Plot, type PlotProps } from "./plot";
import { Scrubber, useScrub } from "./scrubber";

export interface Bar {
  label: string;
  value: number;
  /** Names an event. The bar takes the accent colour. */
  event?: string | undefined;
}

export interface BarChartProps extends Omit<PlotProps, "children"> {
  /** Names the chart and its table. */
  label: string;
  bars: readonly Bar[];
  /** What a bar label is, such as "Cycle". */
  dimension: string;
  measure: string;
  format: (value: number) => string;
  threshold: { value: number; label: string };
  /** Index of the bar that is marked while nobody points at the chart. */
  rest: number;
}

/** Columns against a threshold. */
export function BarChart({
  label,
  bars,
  dimension,
  measure,
  format,
  domain,
  ticks,
  axisLabels,
  threshold,
  rest,
}: BarChartProps) {
  const { index, pick, reset } = useScrub(rest, bars.length);
  const selected = bars[index];
  if (!selected) return null;

  const slot = 100 / bars.length;
  const centre = (index + 0.5) * slot;
  const describe = ({ event, value }: Bar) => [event, format(value)].filter(Boolean).join(" · ");

  return (
    <div className="relative">
      <Plot domain={domain} ticks={ticks} axisLabels={axisLabels}>
        <div aria-hidden className="absolute inset-0 flex items-end">
          {bars.map((bar, position) => (
            <div
              // Bars keep their place when the range changes, so their height can animate.
              key={position}
              className="flex h-full flex-1 items-end justify-center px-px"
            >
              <div
                data-part="bar"
                className={cn(
                  "w-full max-w-4 origin-bottom rounded-t-xs transition-[height,background-color] duration-slow ease-in-out",
                  bar.event ? "bg-signal" : position === index ? "bg-indigo" : "bg-indigo/55",
                )}
                style={{ height: `${toPercent(bar.value, domain)}%` }}
              />
            </div>
          ))}
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 border-t-[1.5px] border-dashed border-ink-secondary/70"
          style={{ bottom: `${toPercent(threshold.value, domain)}%` }}
        >
          <span className="absolute bottom-1 left-0 type-data-s text-ink-secondary uppercase">
            {threshold.label} {format(threshold.value)}
          </span>
        </div>
        <Callout
          title={selected.label}
          value={describe(selected)}
          accent={Boolean(selected.event)}
          className="mb-2.5"
          style={{
            left: `${centre}%`,
            // Slides along its own width, so it never leaves the plot.
            translate: `${-centre}%`,
            bottom: `${toPercent(Math.max(selected.value, threshold.value), domain)}%`,
          }}
        />
        <Scrubber
          label={`${label} by ${dimension.toLowerCase()}`}
          count={bars.length}
          index={index}
          valueText={`${selected.label}, ${describe(selected)}`}
          onPick={pick}
          onReset={reset}
          inset={slot / 2}
        />
      </Plot>
      <ChartTable
        caption={`${label}. ${threshold.label}: ${format(threshold.value)}`}
        columns={[dimension, measure]}
        rows={bars.map((bar) => [bar.label, describe(bar)])}
      />
    </div>
  );
}
