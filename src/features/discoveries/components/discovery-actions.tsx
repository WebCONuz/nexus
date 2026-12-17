"use client";

import type { CatalogObject } from "@/entities/catalog";
import { messages } from "@/shared/i18n";
import { BookmarkIcon, HeartIcon, PlusIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { Button, IconButton } from "@/shared/ui";
import { useDiscovery } from "../hooks/use-discovery";

/** Primary button that saves, with the favourite toggle next to it. */
export function DiscoveryActions({ object }: { object: Pick<CatalogObject, "id" | "name"> }) {
  const { isSaved, isFavourite, toggleSaved, toggleFavourite } = useDiscovery(object);
  return (
    <>
      <Button icon={isSaved ? BookmarkIcon : PlusIcon} onClick={toggleSaved}>
        {isSaved ? messages.discoveries.added : messages.discoveries.add}
      </Button>
      <IconButton
        icon={HeartIcon}
        label={messages.common.addFavourite(object.name)}
        active={isFavourite}
        onClick={toggleFavourite}
        className={cn("size-13", isFavourite && "bg-violet/18 text-violet hover:bg-violet/24")}
        iconClassName={cn(isFavourite && "fill-current")}
      />
    </>
  );
}
