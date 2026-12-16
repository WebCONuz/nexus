"use client";

import type { CatalogObject } from "@/entities/catalog";
import { BookmarkIcon, HeartIcon, PlusIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { Button, IconButton } from "@/shared/ui";
import { useDiscovery } from "../hooks/use-discovery";

/** Primary "Add to Discoveries" button with the favourite toggle next to it. */
export function DiscoveryActions({ object }: { object: Pick<CatalogObject, "id" | "name"> }) {
  const { isSaved, isFavourite, toggleSaved, toggleFavourite } = useDiscovery(object);
  return (
    <>
      <Button icon={isSaved ? BookmarkIcon : PlusIcon} onClick={toggleSaved}>
        {isSaved ? "In your Discoveries" : "Add to Discoveries"}
      </Button>
      <IconButton
        icon={HeartIcon}
        label={`Favourite ${object.name}`}
        active={isFavourite}
        onClick={toggleFavourite}
        className={cn("size-13", isFavourite && "bg-violet/18 text-violet hover:bg-violet/24")}
        iconClassName={cn(isFavourite && "fill-current")}
      />
    </>
  );
}
