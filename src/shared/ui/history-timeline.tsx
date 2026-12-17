import { cn } from "@/shared/lib/cn";

export interface HistoryTimelineProps {
  events: readonly {
    date: string;
    title: string;
    description: string;
    credit?: string | undefined;
  }[];
  className?: string;
}

/** Horizontal rail on desktop, vertical on mobile. The last event carries the accent. */
export function HistoryTimeline({ events, className }: HistoryTimelineProps) {
  return (
    <ol className={cn("grid md:auto-cols-fr md:grid-flow-col", className)}>
      {events.map(({ date, title, description, credit }, index) => {
        const last = index === events.length - 1;
        return (
          <li
            key={title}
            className="relative border-l border-line pb-10 pl-6 last:pb-0 md:border-t md:border-l-0 md:pt-6 md:pr-8 md:pb-0 md:pl-0"
          >
            <span
              aria-hidden
              className={cn(
                "absolute top-0 -left-1.5 size-3 rounded-full border bg-canvas md:-top-1.5 md:left-0",
                last ? "border-signal shadow-glow-signal" : "border-ink-muted",
              )}
            />
            <p className={cn("type-data-s uppercase", last ? "text-signal" : "text-ink-muted")}>
              {date}
            </p>
            <h3 className="mt-2 type-card-title">{title}</h3>
            <p className="mt-1 text-ink-secondary type-body-s">{description}</p>
            {credit && <p className="mt-3 type-data-s text-ink-muted">{credit}</p>}
          </li>
        );
      })}
    </ol>
  );
}
