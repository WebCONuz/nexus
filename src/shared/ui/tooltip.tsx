"use client";

import { Tooltip as RadixTooltip } from "radix-ui";
import type { ReactNode } from "react";

export const TooltipProvider = RadixTooltip.Provider;

export interface TooltipProps {
  title: string;
  detail?: string;
  side?: "top" | "right" | "bottom" | "left";
  /** One focusable element that can take a ref. */
  children: ReactNode;
}

export function Tooltip({ title, detail, side = "top", children }: TooltipProps) {
  return (
    <RadixTooltip.Root>
      <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
      <RadixTooltip.Portal>
        <RadixTooltip.Content
          side={side}
          sideOffset={8}
          className="z-50 rounded-md border border-line bg-panel px-3 py-2 shadow-2"
        >
          <p className="type-label-s">{title}</p>
          {detail && <p className="mt-0.5 type-data-s text-ink-muted">{detail}</p>}
        </RadixTooltip.Content>
      </RadixTooltip.Portal>
    </RadixTooltip.Root>
  );
}
