"use client";

import { getObjectById, type CatalogObject } from "@/entities/catalog";
import { GalaxyDot, KindIcon } from "@/entities/core";
import { galaxies } from "@/entities/galaxy";
import { starSystems } from "@/entities/star-system";
import { useDiscoveriesStore } from "@/features/discoveries";
import { content } from "@/shared/content";
import { messages } from "@/shared/i18n";
import { BookmarkIcon, ClockIcon, ListIcon, OrbitIcon, type Icon } from "@/shared/icons";
import { useRecentStore } from "../model/recent-store";
import { getTeaser } from "../model/readings";

export const listIds = ["galaxies", "systems", "saved", "recent"] as const;
export type ListId = (typeof listIds)[number];

const texts = messages.universe;
const { hud } = content.ui;

export const lists: Record<ListId, { label: string; icon: Icon; empty: string }> = {
  galaxies: { label: hud.galaxies, icon: ListIcon, empty: "" },
  systems: { label: hud.systems, icon: OrbitIcon, empty: "" },
  saved: { label: hud.saved, icon: BookmarkIcon, empty: texts.emptySaved },
  recent: { label: hud.recent, icon: ClockIcon, empty: texts.emptyRecent },
};

const toObjects = (ids: readonly string[]) =>
  ids.map(getObjectById).filter((object) => object !== undefined);

export function useListObjects(id: ListId): readonly CatalogObject[] {
  const saved = useDiscoveriesStore((state) => state.saved);
  const recent = useRecentStore((state) => state.ids);
  switch (id) {
    case "galaxies":
      return galaxies;
    case "systems":
      return starSystems;
    case "saved":
      return toObjects(saved.map((entry) => entry.id));
    case "recent":
      return toObjects(recent);
  }
}

interface ObjectListProps {
  list: ListId;
  currentId: string;
  onSelect: (id: string) => void;
}

export function ObjectList({ list, currentId, onSelect }: ObjectListProps) {
  const objects = useListObjects(list);
  if (objects.length === 0) {
    return <p className="px-3 py-4 text-ink-muted type-body-s">{lists[list].empty}</p>;
  }
  return (
    <ul>
      {objects.map((object) => (
        <li key={object.id}>
          <button
            type="button"
            aria-current={object.id === currentId ? "true" : undefined}
            onClick={() => onSelect(object.id)}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors duration-fast hover:bg-ink/8 aria-[current]:bg-ink/10"
          >
            <KindIcon kind={object.kind} className="shrink-0 text-ink-secondary" />
            <span className="min-w-0 grow">
              <span className="block truncate type-label-s">{object.name}</span>
              <span className="block truncate type-data-s text-ink-muted">{getTeaser(object)}</span>
            </span>
            {object.galaxyId && <GalaxyDot galaxyId={object.galaxyId} />}
          </button>
        </li>
      ))}
    </ul>
  );
}
