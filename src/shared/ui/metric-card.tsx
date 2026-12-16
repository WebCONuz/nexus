import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { ProgressBar } from "./progress";

export interface MetricCardProps {
  label: string;
  value: string;
  unit?: string;
  note?: string;
  /** Fills the gradient track, 0–100. */
  progress?: number;
  children?: ReactNode;
  className?: string;
}

/** Scientific reading: label, mono value, optional scale and note. */
export function MetricCard({
  label,
  value,
  unit,
  note,
  progress,
  children,
  className,
}: MetricCardProps) {
  return (
    <div className={cn("rounded-[20px] border border-line-subtle bg-surface p-5.5", className)}>
      <p className="type-data-s text-ink-muted uppercase">{label}</p>
      <p className="mt-2 font-mono text-[32px] leading-10 tracking-tight">
        {value}
        {unit && <span className="ml-1.5 type-data-s text-ink-muted">{unit}</span>}
      </p>
      {progress !== undefined && <ProgressBar value={progress} label={label} className="mt-2" />}
      {children}
      {note && <p className="mt-3 text-ink-secondary type-body-s">{note}</p>}
    </div>
  );
}

export interface StatCardProps {
  label: string;
  value: string;
  note?: string;
  className?: string;
}

/** Compact counter for dashboards and panels. */
export function StatCard({ label, value, note, className }: StatCardProps) {
  return (
    <div className={cn("rounded-lg border border-line-subtle bg-ink/3 p-4.5", className)}>
      <p className="type-data-s text-ink-muted uppercase">{label}</p>
      <p className="mt-2 type-data-l">{value}</p>
      {note && <p className="mt-1 text-ink-secondary type-body-s">{note}</p>}
    </div>
  );
}
