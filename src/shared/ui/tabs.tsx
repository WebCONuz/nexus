"use client";

import { Tabs as RadixTabs } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/cn";

/** Underline tabs. Compose: Tabs > TabsList > TabsTrigger, then TabsContent. */
export const Tabs = RadixTabs.Root;

export function TabsList({ className, ...props }: ComponentProps<typeof RadixTabs.List>) {
  return (
    <RadixTabs.List
      className={cn(
        "scrollbar-none flex gap-7 overflow-x-auto border-b border-line-subtle",
        className,
      )}
      {...props}
    />
  );
}

export function TabsTrigger({
  className,
  count,
  children,
  ...props
}: ComponentProps<typeof RadixTabs.Trigger> & { count?: string }) {
  return (
    <RadixTabs.Trigger
      className={cn(
        "relative shrink-0 pb-4 text-ink-muted transition-colors duration-base type-label-m hover:text-ink",
        "after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-transparent",
        "data-[state=active]:text-ink data-[state=active]:after:bg-signal",
        "focus-visible:outline-offset-[-2px]",
        className,
      )}
      {...props}
    >
      {children}
      {count && <span className="ml-2 type-data-s text-ink-muted">{count}</span>}
    </RadixTabs.Trigger>
  );
}

export const TabsContent = RadixTabs.Content;
