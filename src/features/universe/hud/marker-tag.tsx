import Image from "next/image";
import type { CatalogObject } from "@/entities/catalog";
import { statusLabels, type ExplorationStatus } from "@/entities/core";
import { getEntityArtwork } from "@/shared/config/assets";
import { cn } from "@/shared/lib/cn";
import { getTeaser } from "../model/readings";

const ringColour: Record<ExplorationStatus, string> = {
  explored: "text-explored",
  partial: "text-partial",
  restricted: "text-restricted",
  uncharted: "text-uncharted",
  "new-signal": "text-new-signal",
};

interface MarkerSymbolProps {
  status: ExplorationStatus;
  /** On the route of NX-0001: an accent colour and a second ring. */
  signal?: boolean;
  className?: string;
}

export function MarkerSymbol({ status, signal = false, className }: MarkerSymbolProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex size-4.5 shrink-0 items-center justify-center rounded-full border border-current bg-canvas/40",
        signal ? "text-signal" : ringColour[status],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-ink" />
      {signal && <span className="absolute -inset-1.5 rounded-full border border-current/40" />}
    </span>
  );
}

interface MarkerTagProps {
  object: CatalogObject;
  selected?: boolean | undefined;
  labelled: boolean;
  hovered?: boolean;
  onHover?: (hovered: boolean) => void;
  onSelect: (id: string) => void;
}

/**
 * Marker with its label and hover card. A pointer shortcut only: keyboard and screen reader users
 * reach the same objects through the navigation panel, so it stays out of the tab order.
 */
export function MarkerTag({
  object,
  selected = false,
  labelled,
  hovered = false,
  onHover,
  onSelect,
}: MarkerTagProps) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-hidden
      data-marker={object.id}
      onClick={() => onSelect(object.id)}
      onPointerEnter={(event) => onHover?.(event.pointerType === "mouse")}
      onPointerLeave={() => onHover?.(false)}
      className="relative block size-9"
    >
      <MarkerSymbol
        status={object.status}
        signal={object.kind === "star-system" && object.onSignalRoute}
        className={cn(
          "absolute inset-0 m-auto transition-transform duration-fast",
          (hovered || selected) && "scale-125",
        )}
      />
      {labelled && !hovered && (
        <span className="pointer-events-none absolute top-0.5 left-8.5 text-left type-data-s whitespace-nowrap text-shadow-[0_0_6px_var(--nx-space-black)]">
          <span className="block">{object.name}</span>
          <span className="block text-ink-secondary max-md:hidden">
            {object.coordinates?.sector ?? statusLabels[object.status]}
          </span>
        </span>
      )}
      {hovered && (
        <span className="glass absolute bottom-10 left-1/2 block -translate-x-1/2 rounded-lg p-3.5 text-left whitespace-nowrap glass-strong">
          <span className="flex items-center gap-2.5">
            <Image
              src={getEntityArtwork(object.id, object.galaxyId).src}
              alt=""
              width={36}
              height={36}
              className="size-9 rounded-full object-cover"
            />
            <span>
              <span className="block type-label-m">{object.name}</span>
              <span className="block type-data-s text-ink-secondary">{getTeaser(object)}</span>
            </span>
          </span>
          <span className="mt-2 block type-data-s text-ink-muted">Click to focus</span>
        </span>
      )}
    </button>
  );
}
