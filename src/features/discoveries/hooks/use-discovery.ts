"use client";

import type { CatalogObject } from "@/entities/catalog";
import { routes } from "@/shared/config/routes";
import { BookmarkIcon, HeartIcon } from "@/shared/icons";
import { toast } from "@/shared/ui";
import { useDiscoveriesStore } from "../model/store";

/** Saved and favourite state of one object, with actions that confirm through a toast. */
export function useDiscovery({ id, name }: Pick<CatalogObject, "id" | "name">) {
  const isSaved = useDiscoveriesStore((state) => state.saved.some((entry) => entry.id === id));
  const isFavourite = useDiscoveriesStore((state) => state.favouriteIds.includes(id));
  const toggleSaved = useDiscoveriesStore((state) => state.toggleSaved);
  const toggleFavourite = useDiscoveriesStore((state) => state.toggleFavourite);

  return {
    isSaved,
    isFavourite,
    toggleSaved: () => {
      const added = toggleSaved(id);
      toast({
        title: added ? `${name} added to Discoveries` : `${name} removed from Discoveries`,
        icon: BookmarkIcon,
        action: added ? { label: "View", href: routes.discoveries } : undefined,
      });
    },
    toggleFavourite: () => {
      const added = toggleFavourite(id);
      toast({
        title: added ? `${name} added to favourites` : `${name} removed from favourites`,
        icon: HeartIcon,
      });
    },
  };
}
