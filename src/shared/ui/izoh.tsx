"use client";

import { Tooltip as RadixTooltip } from "radix-ui";
import { Fragment, useRef, useState, type ReactNode } from "react";
import { content } from "@/shared/content";
import { messages } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { useFirstUse } from "./glossary-scope";

const { overline, marks, sources } = messages.glossary;

export interface IzohProps {
  /** An entry of `content.glossary`. */
  term: string;
  children: ReactNode;
  className?: string;
}

/** A word with an explanation from the glossary. Only its first use on a page is marked. */
export function Izoh({ term, children, className }: IzohProps) {
  const first = useFirstUse(term);
  const entry = content.glossary.find((candidate) => candidate.term === term);
  if (!entry) throw new Error(`No glossary entry "${term}"`);
  return first ? (
    <Explained entry={entry} className={className}>
      {children}
    </Explained>
  ) : (
    children
  );
}

interface ExplainedProps {
  entry: { term: string; text: string };
  children: ReactNode;
  className: string | undefined;
}

function Explained({ entry, children, className }: ExplainedProps) {
  const [open, setOpen] = useState(false);
  /** A touch closes the tooltip before its click arrives, so the click has to know. */
  const wasOpen = useRef(false);
  const byTouch = useRef(false);
  const source = sources[entry.term];

  return (
    <RadixTooltip.Root open={open} onOpenChange={setOpen} delayDuration={150}>
      <RadixTooltip.Trigger asChild>
        <button
          type="button"
          onPointerDownCapture={(event) => {
            byTouch.current = event.pointerType === "touch";
            wasOpen.current = open;
          }}
          onClick={(event) => {
            // Radix would close it. A tap toggles, and a mouse click leaves it open.
            event.preventDefault();
            setOpen(!(byTouch.current && wasOpen.current));
          }}
          className={cn(
            // 1px line of dashes: 2px drawn, 3px left out.
            "relative z-10 inline cursor-help rounded-xs bg-[repeating-linear-gradient(90deg,var(--accent-signal)_0_2px,transparent_2px_5px)] bg-[length:100%_1px] bg-bottom bg-no-repeat pb-px text-left [letter-spacing:inherit] [text-transform:inherit] [font:inherit]",
            className,
          )}
        >
          {children}
        </button>
      </RadixTooltip.Trigger>
      <RadixTooltip.Portal>
        <RadixTooltip.Content
          side="top"
          sideOffset={10}
          collisionPadding={12}
          data-part="izoh"
          className="glass relative z-100 w-70 rounded-lg p-4 glass-strong data-[state=closed]:animate-tooltip-out data-[state=delayed-open]:animate-tooltip-in data-[state=instant-open]:animate-tooltip-in"
        >
          <p className="type-overline text-signal">{overline}</p>
          <p className="mt-2 type-card-title">{entry.term}</p>
          <p className="mt-1.5 text-ink-secondary type-body-s">{entry.text}</p>
          {source && <p className="mt-3 type-data-s text-ink-muted">{source}</p>}
        </RadixTooltip.Content>
      </RadixTooltip.Portal>
    </RadixTooltip.Root>
  );
}

const pattern = new RegExp(
  `(${Object.keys(marks)
    .map((word) => word.replace(/[*+?.()|[\]\\]/g, "\\$&"))
    .join("|")})`,
  "giu",
);

/** Running text whose terms get their explanation at the first use. */
export function GlossaryText({ children }: { children: string }) {
  return children.split(pattern).map((part, index) => {
    const term = marks[part.toLowerCase()];
    return term ? (
      <Izoh key={index} term={term}>
        {part}
      </Izoh>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    );
  });
}
