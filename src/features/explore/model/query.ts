import Fuse from "fuse.js";
import { catalog, type CatalogObject } from "@/entities/catalog";
import type { ExplorationStatus, GalaxyId, ObjectKind } from "@/entities/core";
import { getGalaxy } from "@/entities/galaxy";

export const PAGE_SIZE = 12;

export interface ExploreQuery {
  search: string;
  kind: ObjectKind | "all";
  galaxyId: GalaxyId | "all";
  status: ExplorationStatus | "all";
  sort: "featured" | "name";
}

export const defaultQuery: ExploreQuery = {
  search: "",
  kind: "all",
  galaxyId: "all",
  status: "all",
  sort: "featured",
};

const fuse = new Fuse(catalog, {
  keys: [
    { name: "name", weight: 3 },
    "classification",
    "coordinates.sector",
    { name: "galaxy", getFn: (object) => getGalaxy(object.galaxyId).name },
  ],
  threshold: 0.3,
  ignoreLocation: true,
});

/** Search relevance wins over the sort order while there is a search term. */
export function queryCatalog(query: ExploreQuery): CatalogObject[] {
  const search = query.search.trim();
  const candidates = search ? fuse.search(search).map(({ item }) => item) : [...catalog];
  const matches = candidates.filter(
    (object) =>
      (query.kind === "all" || object.kind === query.kind) &&
      (query.galaxyId === "all" || object.galaxyId === query.galaxyId) &&
      (query.status === "all" || object.status === query.status),
  );
  return query.sort === "name" && !search
    ? matches.sort((a, b) => a.name.localeCompare(b.name))
    : matches;
}
