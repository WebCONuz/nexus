"use client";

import { getObjectHref, type CatalogObject } from "@/entities/catalog";
import {
  formatLocation,
  GalaxyDot,
  getArtwork,
  kindLabels,
  KindIcon,
  statusLabels,
  statusTones,
} from "@/entities/core";
import { useUnits } from "@/features/settings";
import { messages } from "@/shared/i18n";
import { BookmarkIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { ObjectCard } from "@/shared/ui";
import { useDiscovery } from "../hooks/use-discovery";

interface CatalogCardProps {
  object: CatalogObject;
  /** Opens a preview on the current page instead of the object's own link. */
  previewHref?: string | undefined;
  className?: string;
}

/** ObjectCard for a catalogue object, wired to the visitor's collection. */
export function CatalogCard({ object, previewHref, className }: CatalogCardProps) {
  const { isSaved, isFavourite, toggleSaved, toggleFavourite } = useDiscovery(object);
  const units = useUnits();

  return (
    <div className={cn("relative", className)}>
      <ObjectCard
        href={previewHref ?? getObjectHref(object)}
        scroll={previewHref === undefined}
        title={object.name}
        description={object.summary}
        category={kindLabels[object.kind].one}
        categoryIcon={<KindIcon kind={object.kind} size={12} />}
        classification={object.classification}
        marker={object.galaxyId && <GalaxyDot galaxyId={object.galaxyId} />}
        location={formatLocation(object, units)}
        status={{ tone: statusTones[object.status], label: statusLabels[object.status] }}
        artwork={getArtwork(object)}
        selected={isSaved}
        favourite={{ active: isFavourite, onToggle: toggleFavourite }}
      />
      <button
        type="button"
        aria-pressed={isSaved}
        aria-label={messages.common.addDiscovery(object.name)}
        onClick={toggleSaved}
        className={cn(
          "glass absolute top-3.75 right-14 flex size-9 items-center justify-center rounded-full",
          isSaved && "text-signal",
        )}
      >
        <BookmarkIcon className={cn(isSaved && "fill-current")} />
      </button>
    </div>
  );
}
