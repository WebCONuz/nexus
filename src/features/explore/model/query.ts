import Fuse from "fuse.js";
import { z } from "zod";
import { catalog, type CatalogObject } from "@/entities/catalog";
import { explorationStatusSchema, galaxyIdSchema, objectKindSchema } from "@/entities/core";
import { getGalaxy } from "@/entities/galaxy";
import { routes } from "@/shared/config/routes";

export const PAGE_SIZE = 12;

/** The address as a query. Values that are missing or edited by hand fall back one by one. */
const exploreQuerySchema = z.object({
  q: z.string().catch(""),
  kind: z.enum(["all", ...objectKindSchema.options]).catch("all"),
  galaxy: z.enum(["all", ...galaxyIdSchema.options]).catch("all"),
  status: z.enum(["all", ...explorationStatusSchema.options]).catch("all"),
  sort: z.enum(["featured", "newest", "oldest", "name"]).catch("featured"),
  view: z.enum(["grid", "list"]).catch("grid"),
  page: z.coerce.number().int().positive().catch(1),
  /** The object in the preview. */
  object: z.string().catch(""),
});
export type ExploreQuery = z.infer<typeof exploreQuerySchema>;

export const defaultQuery: ExploreQuery = exploreQuerySchema.parse({});

export const parseQuery = (search: string): ExploreQuery =>
  exploreQuerySchema.parse(Object.fromEntries(new URLSearchParams(search)));

/** The address of a query. Defaults are left out, so links stay short. */
export function getExploreHref(query: ExploreQuery): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== defaultQuery[key as keyof ExploreQuery]) params.set(key, String(value));
  }
  return params.size > 0 ? `${routes.explore}?${params}` : routes.explore;
}

export const isFiltered = ({ q, kind, galaxy, status }: ExploreQuery) =>
  q.trim() !== "" || kind !== "all" || galaxy !== "all" || status !== "all";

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

/** Objects without a date come last in both directions. */
function compareDiscovery(a: CatalogObject, b: CatalogObject, direction: 1 | -1): number {
  const [first, second] = [a.discovery?.cycle, b.discovery?.cycle];
  if (!first || !second) return Number(!first) - Number(!second);
  return first < second ? -direction : first > second ? direction : 0;
}

/** "featured" keeps the order of the catalogue, or that of relevance while searching. */
export function queryCatalog({ q, kind, galaxy, status, sort }: ExploreQuery): CatalogObject[] {
  const search = q.trim();
  const candidates = search ? fuse.search(search).map(({ item }) => item) : catalog;
  const matches = candidates.filter(
    (object) =>
      (kind === "all" || object.kind === kind) &&
      (galaxy === "all" || object.galaxyId === galaxy) &&
      (status === "all" || object.status === status),
  );
  switch (sort) {
    case "featured":
      return matches;
    case "name":
      return matches.sort((a, b) => a.name.localeCompare(b.name));
    case "newest":
      return matches.sort((a, b) => compareDiscovery(a, b, -1));
    case "oldest":
      return matches.sort((a, b) => compareDiscovery(a, b, 1));
  }
}

/** One page, or every page up to it where more objects are added below. */
export function getVisible<T>(results: readonly T[], page: number, cumulative: boolean) {
  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const start = cumulative ? 0 : (current - 1) * PAGE_SIZE;
  return { page: current, pageCount, visible: results.slice(start, current * PAGE_SIZE) };
}
