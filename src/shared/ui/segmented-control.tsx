"use client";

import { ToggleGroup } from "radix-ui";
import { cn } from "@/shared/lib/cn";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  count?: string;
}

export interface SegmentedControlProps<T extends string> {
  label: string;
  options: readonly SegmentedOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  /** "sm" fits a card header. */
  size?: "sm" | "md";
  className?: string;
}

/** Single choice from a few options. Arrow keys move between segments. */
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onValueChange,
  size = "md",
  className,
}: SegmentedControlProps<T>) {
  return (
    <ToggleGroup.Root
      type="single"
      aria-label={label}
      value={value}
      onValueChange={(next) => {
        // Radix reports "" when the active segment is pressed again. One option always stays on.
        const option = options.find((candidate) => candidate.value === next);
        if (option) onValueChange(option.value);
      }}
      className={cn(
        "scrollbar-none inline-flex max-w-full gap-0.5 overflow-x-auto rounded-full border border-line bg-ink/3 p-1",
        className,
      )}
    >
      {options.map((option) => (
        <ToggleGroup.Item
          key={option.value}
          value={option.value}
          className={cn(
            "shrink-0 rounded-full text-ink-muted transition-colors duration-base hover:text-ink data-[state=on]:bg-ink/14 data-[state=on]:text-ink",
            size === "sm" ? "h-6.5 px-3 type-data-s" : "h-9 px-4 type-label-s",
          )}
        >
          {option.label}
          {option.count && (
            <span className="ml-1.5 type-data-s text-ink-muted">{option.count}</span>
          )}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}
