import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import type { StatusTone } from "./pill";

const tones: Record<StatusTone, string> = {
  explored: "border-explored/35 bg-explored/12 text-explored",
  partial: "border-partial/35 bg-partial/12 text-partial",
  restricted: "border-restricted/35 bg-restricted/12 text-restricted",
  uncharted: "border-uncharted/35 bg-uncharted/12 text-uncharted",
  "new-signal": "border-new-signal/35 bg-new-signal/12 text-new-signal",
  neutral: "border-line bg-ink/5 text-ink-secondary",
  filter: "border-indigo/35 bg-indigo/12 text-indigo",
  info: "border-violet/35 bg-violet/12 text-violet",
};

/** Sentence-case status used inside cards and panels. StatusPill is the mono HUD version. */
export function StatusTag({ tone, children }: { tone: StatusTone; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.25 type-label-s",
        tones[tone],
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}
