import { GalaxyDot } from "@/entities/core";
import type { Galaxy } from "@/entities/galaxy";
import { formatNumber } from "@/shared/lib/format";
import { cn } from "@/shared/lib/cn";

interface GalaxyLabelProps {
  galaxy: Galaxy;
  selected: boolean;
  highlighted?: boolean;
  onSelect?: () => void;
}

/**
 * Name tag on the map. A pointer shortcut only: keyboard and screen reader users have the
 * switcher below the map, so the tag stays out of the tab order.
 */
export function GalaxyLabel({ galaxy, selected, highlighted = false, onSelect }: GalaxyLabelProps) {
  const detail = galaxy.systemCount ? `${formatNumber(galaxy.systemCount)} systems` : galaxy.status;
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-hidden
      onClick={onSelect}
      className="block text-left whitespace-nowrap"
    >
      <span
        className={cn(
          "inline-flex items-center gap-2 rounded-full border px-2.5 py-1 type-data-s text-ink uppercase transition-colors duration-base",
          selected || highlighted
            ? "border-line-strong bg-canvas/70 backdrop-blur-md"
            : "border-transparent",
        )}
      >
        <GalaxyDot galaxyId={galaxy.galaxyId} />
        {galaxy.name}
      </span>
      <span className="mt-1 block px-2.5 type-data-s text-ink-muted max-md:hidden">
        {galaxy.code} · {galaxy.status === "restricted" ? "restricted" : detail}
      </span>
    </button>
  );
}
