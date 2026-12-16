import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

const statusPillVariants = cva(
  "inline-flex h-7 shrink-0 items-center gap-2 rounded-full border px-2.5 type-data-s whitespace-nowrap uppercase",
  {
    variants: {
      tone: {
        explored: "border-explored/30 bg-explored/8",
        partial: "border-partial/30 bg-partial/8",
        restricted: "border-restricted/30 bg-restricted/8",
        uncharted: "border-uncharted/30 bg-uncharted/8",
        "new-signal": "border-new-signal/30 bg-new-signal/8",
        neutral: "border-line bg-ink/5",
        filter: "border-indigo/40 bg-indigo/16",
        info: "border-violet/30 bg-violet/8",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export type StatusTone = NonNullable<VariantProps<typeof statusPillVariants>["tone"]>;

const dotColour: Record<StatusTone, string> = {
  explored: "text-explored",
  partial: "text-partial",
  restricted: "text-restricted",
  uncharted: "text-uncharted",
  "new-signal": "text-new-signal",
  neutral: "text-ink-secondary",
  filter: "text-indigo",
  info: "text-violet",
};

export function GlowDot({ tone, className }: { tone: StatusTone; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "size-1.5 shrink-0 rounded-full bg-current shadow-[0_0_8px_currentColor]",
        dotColour[tone],
        className,
      )}
    />
  );
}

export interface StatusPillProps {
  tone: StatusTone;
  children: ReactNode;
  className?: string;
}

export function StatusPill({ tone, children, className }: StatusPillProps) {
  return (
    <span className={cn(statusPillVariants({ tone }), className)}>
      <GlowDot tone={tone} />
      {children}
    </span>
  );
}

export interface MetaPillProps {
  label: string;
  value: ReactNode;
  tone?: StatusTone;
  className?: string;
}

/** Key and value in one pill: "SYSTEM STATUS  SIGNAL NX-0001 · LOCKED". */
export function MetaPill({ label, value, tone, className }: MetaPillProps) {
  return (
    <span
      className={cn(
        statusPillVariants({ tone: "neutral" }),
        "h-7.5 bg-canvas/50 px-3 normal-case backdrop-blur-md",
        className,
      )}
    >
      {tone && <GlowDot tone={tone} />}
      <span className="text-ink-muted uppercase">{label}</span>
      <span>{value}</span>
    </span>
  );
}
