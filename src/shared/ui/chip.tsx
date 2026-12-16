import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/cn";

export interface ChipProps extends ComponentProps<"button"> {
  selected?: boolean;
  count?: string;
}

/** Toggle filter. */
export function Chip({ selected = false, count, className, children, ...props }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-4 type-label-s transition-colors duration-base disabled:pointer-events-none disabled:opacity-38",
        selected
          ? "border-signal/60 bg-signal/12 text-ink"
          : "border-line bg-ink/3 text-ink-secondary hover:bg-ink/8 hover:text-ink",
        className,
      )}
      {...props}
    >
      {children}
      {count && <span className="type-data-s text-ink-muted">{count}</span>}
    </button>
  );
}
