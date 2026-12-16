import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

export interface SectionHeaderProps {
  /** Two-digit section number, such as "01". */
  index: string;
  overline: string;
  title: ReactNode;
  id?: string;
  /** Text or controls aligned to the right on desktop. */
  aside?: ReactNode;
  size?: "h1" | "h2";
  className?: string;
}

/** "01 —— OVERLINE", then the section title. */
export function SectionHeader({
  index,
  overline,
  title,
  id,
  aside,
  size = "h2",
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn("flex flex-col gap-6 md:flex-row md:items-end md:justify-between", className)}
    >
      <div>
        <p className="flex items-center gap-4 type-overline text-ink-secondary">
          <span className="text-signal">{index}</span>
          <span aria-hidden className="h-px w-12 bg-signal/60" />
          {overline}
        </p>
        <h2 id={id} className={cn("mt-4", size === "h1" ? "type-h1" : "type-h2")}>
          {title}
        </h2>
      </div>
      {aside && <div className="max-w-full md:max-w-100">{aside}</div>}
    </div>
  );
}
