import { cn } from "@/shared/lib/cn";
import type { PlaceCategory } from "../model";

const colours: Record<PlaceCategory, string> = {
  "black-hole": "text-signal",
  "star-system": "text-warning",
  "star-cluster": "text-azure",
  star: "text-ember",
  nebula: "text-violet",
  galaxy: "text-ink-secondary",
};

interface PlaceSymbolProps {
  category: PlaceCategory;
  className?: string;
}

/** Marks a place on a map. The same category has the same colour on every map. */
export function PlaceSymbol({ category, className }: PlaceSymbolProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex size-4.5 shrink-0 items-center justify-center rounded-full border border-current bg-canvas/40",
        colours[category],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-ink" />
      {category === "black-hole" && (
        <span className="absolute -inset-1.5 rounded-full border border-current/40" />
      )}
    </span>
  );
}
