import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

const clampPercent = (value: number) => Math.min(100, Math.max(0, value));

export interface ProgressBarProps {
  value: number;
  label: string;
  className?: string;
}

export function ProgressBar({ value, label, className }: ProgressBarProps) {
  const percent = clampPercent(value);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("h-0.75 overflow-hidden rounded-full bg-ink/8", className)}
    >
      <div className="h-full rounded-full bg-grad-signal" style={{ width: `${percent}%` }} />
    </div>
  );
}

export interface ProgressRingProps {
  value: number;
  label: string;
  size?: number;
  strokeWidth?: number;
  /** Any CSS colour. Defaults to the signal accent. */
  colour?: string;
  children?: ReactNode;
  className?: string;
}

export function ProgressRing({
  value,
  label,
  size = 96,
  strokeWidth = 6,
  colour = "var(--accent-signal)",
  children,
  className,
}: ProgressRingProps) {
  const percent = clampPercent(value);
  const radius = (size - strokeWidth) / 2;
  const centre = size / 2;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("relative inline-flex items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="absolute inset-0 -rotate-90" aria-hidden>
        <circle
          cx={centre}
          cy={centre}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          stroke="var(--border-subtle)"
        />
        {percent > 0 && (
          <circle
            cx={centre}
            cy={centre}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            stroke={colour}
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={`${percent} 100`}
          />
        )}
      </svg>
      {children}
    </div>
  );
}
