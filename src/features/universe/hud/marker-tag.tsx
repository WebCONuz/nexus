import Image from "next/image";
import { getObjectById } from "@/entities/catalog";
import { getArtwork } from "@/entities/core";
import { PlaceSymbol } from "@/entities/galaxy";
import { messages } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import type { MapMarker } from "../model/markers";
import { getTeaser } from "../model/readings";

interface MarkerTagProps {
  marker: MapMarker;
  /** The note with its distance in the chosen unit. */
  note: string;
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
  marker,
  note,
  selected = false,
  labelled,
  hovered = false,
  onHover,
  onSelect,
}: MarkerTagProps) {
  const { id, name, category, known } = marker;
  const card = hovered && known;
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-hidden
      data-marker={id}
      disabled={!known}
      onClick={() => onSelect(id)}
      onPointerEnter={(event) => onHover?.(event.pointerType === "mouse")}
      onPointerLeave={() => onHover?.(false)}
      className="relative block size-9"
    >
      <PlaceSymbol
        category={category}
        className={cn(
          "absolute inset-0 m-auto transition-transform duration-fast",
          (hovered || selected) && "scale-125",
        )}
      />
      {(labelled || hovered) && !card && (
        <span className="pointer-events-none absolute top-0.5 left-8.5 text-left type-data-s whitespace-nowrap text-shadow-[0_0_3px_var(--nx-space-black),0_0_6px_var(--nx-space-black)]">
          <span className={cn("block", !known && "text-ink-secondary")}>{name}</span>
          <span className="block text-ink-secondary max-md:hidden">{note}</span>
        </span>
      )}
      {card && <HoverCard id={id} />}
    </button>
  );
}

function HoverCard({ id }: { id: string }) {
  const object = getObjectById(id);
  if (!object) return null;
  return (
    <span className="glass absolute bottom-10 left-1/2 block -translate-x-1/2 rounded-lg p-3.5 text-left whitespace-nowrap glass-strong">
      <span className="flex items-center gap-2.5">
        <Image
          src={getArtwork(object).src}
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
      <span className="mt-2 block type-data-s text-ink-muted">
        {messages.universe.clickToFocus}
      </span>
    </span>
  );
}
