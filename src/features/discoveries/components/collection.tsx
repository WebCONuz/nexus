"use client";

import { useState } from "react";
import { getObjectById } from "@/entities/catalog";
import { kindLabels, objectKindSchema, type ObjectKind } from "@/entities/core";
import { routes } from "@/shared/config/routes";
import { BookmarkIcon } from "@/shared/icons";
import { ButtonLink, EmptyState, SectionHeader, SegmentedControl } from "@/shared/ui";
import { useDiscoveriesStore } from "../model/store";
import { CatalogCard } from "./catalog-card";

type Filter = "all" | "favourites" | ObjectKind;

/** Everything the Explorer saved or marked as a favourite on this device. */
export function Collection() {
  const saved = useDiscoveriesStore((state) => state.saved);
  const favouriteIds = useDiscoveriesStore((state) => state.favouriteIds);
  const [filter, setFilter] = useState<Filter>("all");

  const resolve = (ids: string[]) =>
    ids.map(getObjectById).filter((object) => object !== undefined);
  const savedObjects = resolve(saved.map(({ id }) => id));
  const favourites = resolve(favouriteIds);

  if (savedObjects.length === 0 && favourites.length === 0) {
    return (
      <EmptyState
        icon={BookmarkIcon}
        title="Your archive is waiting."
        description="Save a planet, galaxy or artifact while exploring and it will appear here — with your notes and mission history."
        actions={<ButtonLink href={routes.explore}>Explore objects</ButtonLink>}
      />
    );
  }

  const options: { value: Filter; label: string; count: string }[] = [
    { value: "all", label: "Saved", count: String(savedObjects.length) },
    { value: "favourites", label: "Favourites", count: String(favourites.length) },
    ...objectKindSchema.options
      .map((kind) => ({
        value: kind,
        label: kindLabels[kind].many,
        count: String(savedObjects.filter((object) => object.kind === kind).length),
      }))
      .filter(({ count }) => count !== "0"),
  ];
  // The chosen kind can disappear when its last object is removed.
  const active = options.some(({ value }) => value === filter) ? filter : "all";
  const visible =
    active === "favourites"
      ? favourites
      : savedObjects.filter((object) => active === "all" || object.kind === active);

  return (
    <section aria-labelledby="collection-title">
      <SectionHeader
        id="collection-title"
        index="01"
        overline="Collection"
        title="Saved to your archive"
        aside={
          <SegmentedControl<Filter>
            label="Filter the collection"
            options={options}
            value={active}
            onValueChange={setFilter}
          />
        }
        className="md:[&>div:last-child]:max-w-none"
      />
      {visible.length > 0 ? (
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((object) => (
            <li key={object.id}>
              <CatalogCard object={object} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-10 text-ink-secondary type-body-m">Nothing here yet.</p>
      )}
    </section>
  );
}
