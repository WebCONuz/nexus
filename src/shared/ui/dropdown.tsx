"use client";

import { DropdownMenu } from "radix-ui";
import { ChevronDownIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";

export interface DropdownOption<T extends string> {
  value: T;
  label: string;
}

export interface DropdownProps<T extends string> {
  /** Shown before the value: "Sort  Recently discovered". */
  label: string;
  options: readonly DropdownOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  className?: string;
}

export function Dropdown<T extends string>({
  label,
  options,
  value,
  onValueChange,
  className,
}: DropdownProps<T>) {
  const selected = options.find((option) => option.value === value);
  return (
    // Non-modal: a modal menu locks body scroll and shifts the page by the scrollbar width.
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger
        className={cn(
          "inline-flex h-10.5 shrink-0 items-center gap-2 rounded-full border border-line bg-ink/3 px-4 type-label-s transition-colors duration-fast hover:bg-ink/8 data-[state=open]:border-signal/60",
          className,
        )}
      >
        <span className="text-ink-muted">{label}</span>
        <span>{selected?.label}</span>
        <ChevronDownIcon size={14} className="text-ink-muted" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={8}
          className="z-50 min-w-48 rounded-lg border border-line bg-panel p-1.5 shadow-overlay"
        >
          <DropdownMenu.RadioGroup
            value={value}
            onValueChange={(next) => {
              const option = options.find((candidate) => candidate.value === next);
              if (option) onValueChange(option.value);
            }}
          >
            {options.map((option) => (
              <DropdownMenu.RadioItem
                key={option.value}
                value={option.value}
                className="cursor-pointer rounded-sm px-3 py-2 text-ink-secondary outline-none type-body-s data-highlighted:bg-ink/8 data-highlighted:text-ink data-[state=checked]:text-signal"
              >
                {option.label}
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
