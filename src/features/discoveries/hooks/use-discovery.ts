"use client";

import type { CatalogObject } from "@/entities/catalog";
import { routes } from "@/shared/config/routes";
import { messages } from "@/shared/i18n";
import { BookmarkIcon, HeartIcon } from "@/shared/icons";
import { toast } from "@/shared/ui";
import { useDiscoveriesStore } from "../model/store";

const texts = messages.discoveries;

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
        title: added ? texts.toasts.added(name) : texts.toasts.removed(name),
        icon: BookmarkIcon,
        action: added ? { label: texts.view, href: routes.discoveries } : undefined,
      });
    },
    toggleFavourite: () => {
      const added = toggleFavourite(id);
      toast({
        title: added ? texts.toasts.favourite(name) : texts.toasts.unfavourite(name),
        icon: HeartIcon,
      });
    },
  };
}
