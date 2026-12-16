"use client";

import { Switch as RadixSwitch } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/cn";

/** Needs an accessible name: `aria-label`, `aria-labelledby` or a wrapping label. */
export function Switch({ className, ...props }: ComponentProps<typeof RadixSwitch.Root>) {
  return (
    <RadixSwitch.Root
      className={cn(
        "relative h-5.5 w-10 shrink-0 rounded-full bg-ink/14 transition-colors duration-base ease-standard",
        "disabled:opacity-38 data-[state=checked]:bg-signal",
        className,
      )}
      {...props}
    >
      <RadixSwitch.Thumb className="block size-4 translate-x-0.75 rounded-full bg-ink transition-transform duration-base ease-standard data-[state=checked]:translate-x-5.25 data-[state=checked]:bg-canvas" />
    </RadixSwitch.Root>
  );
}
