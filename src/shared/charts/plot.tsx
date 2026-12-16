import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { toPercent, type Domain } from "./geometry";

export interface AxisTick {
  value: number;
  label: string;
}

export interface PlotProps {
  domain: Domain;
  ticks: readonly AxisTick[];
  /** Labels under the horizontal axis, spread from edge to edge. */
  axisLabels: readonly string[];
  children: ReactNode;
}

/** Plot area with gridlines and value labels in a gutter on the left. */
export function Plot({ domain, ticks, axisLabels, children }: PlotProps) {
  return (
    <div className="pl-9">
      <div className="relative h-50 rounded-xs outline-offset-4 outline-signal has-[:focus-visible]:outline-2">
        {ticks.map(({ value, label }) => (
          <div
            key={value}
            aria-hidden
            className="absolute inset-x-0 h-px bg-line-subtle"
            style={{ bottom: `${toPercent(value, domain)}%` }}
          >
            <span className="absolute top-0 right-full mr-2.5 -translate-y-1/2 type-data-s whitespace-nowrap text-ink-muted tabular-nums">
              {label}
            </span>
          </div>
        ))}
        {children}
      </div>
      <div
        aria-hidden
        className="mt-2.5 flex justify-between type-data-s whitespace-nowrap text-ink-muted"
      >
        {axisLabels.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
    </div>
  );
}

export interface CalloutProps {
  title: string;
  value: string;
  accent?: boolean;
  className?: string;
  style: CSSProperties;
}

/** Reading that floats beside the selected mark. */
export function Callout({ title, value, accent = false, className, style }: CalloutProps) {
  return (
    <div
      aria-hidden
      data-part="callout"
      style={style}
      className={cn(
        "pointer-events-none absolute z-10 rounded-[10px] border border-line bg-elevated/90 px-3 py-2 whitespace-nowrap shadow-2",
        className,
      )}
    >
      <p className="type-data-s text-ink-secondary uppercase">{title}</p>
      <p className={cn("mt-0.5 type-data-m", accent && "text-signal")}>{value}</p>
    </div>
  );
}

export interface ChartTableProps {
  caption: string;
  columns: readonly [string, string];
  rows: readonly (readonly [string, string])[];
}

/** The plotted numbers for screen readers. */
export function ChartTable({ caption, columns, rows }: ChartTableProps) {
  return (
    <div className="sr-only">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
