"use client";

import { getObjectHref, type CatalogObject } from "@/entities/catalog";
import { GalaxyDot, kindLabels, KindIcon, statusLabels } from "@/entities/core";
import { getGalaxy } from "@/entities/galaxy";
import { getEntityArtwork } from "@/shared/config/assets";
import { BookmarkIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { formatCoordinates } from "@/shared/lib/format";
import { ObjectCard } from "@/shared/ui";
import { useDiscovery } from "../hooks/use-discovery";

interface CatalogCardProps {
  object: CatalogObject;
  /** Opens a preview on the current page instead of the object's own link. */
  previewHref?: string | undefined;
  className?: string;
}

/** ObjectCard for a catalogue object, wired to the Explorer's archive. */
export function CatalogCard({ object, previewHref, className }: CatalogCardProps) {
  const { isSaved, isFavourite, toggleSaved, toggleFavourite } = useDiscovery(object);

  return (
    <div className={cn("relative", className)}>
      <ObjectCard
        href={previewHref ?? getObjectHref(object)}
        scroll={previewHref === undefined}
        title={object.name}
        description={object.summary}
        category={kindLabels[object.kind].one}
        categoryIcon={<KindIcon kind={object.kind} size={12} />}
        classification={`${getGalaxy(object.galaxyId).name} · ${object.classification}`}
        marker={<GalaxyDot galaxyId={object.galaxyId} />}
        coordinates={object.coordinates && formatCoordinates(object.coordinates, { compact: true })}
        status={{ tone: object.status, label: statusLabels[object.status] }}
        artwork={getEntityArtwork(object.id, object.galaxyId)}
        selected={isSaved}
        favourite={{ active: isFavourite, onToggle: toggleFavourite }}
      />
      <button
        type="button"
        aria-pressed={isSaved}
        aria-label={`Add ${object.name} to Discoveries`}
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
