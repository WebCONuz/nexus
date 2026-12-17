import { z } from "zod";
import {
  getObjectById,
  listedObjects,
  searchCatalog,
  type CatalogObject,
} from "@/entities/catalog";
import { galaxyIdSchema, objectKindSchema, studyStatusSchema } from "@/entities/core";
import { routes } from "@/shared/config/routes";
import { kmToLightYears, parseKilometres, parseLightYears } from "@/shared/lib/units";

export const PAGE_SIZE = 12;

/** The address as a query. Values that are missing or edited by hand fall back one by one. */
const exploreQuerySchema = z.object({
  q: z.string().catch(""),
  kind: z.enum(["all", ...objectKindSchema.options]).catch("all"),
  galaxy: z.enum(["all", ...galaxyIdSchema.options]).catch("all"),
  status: z.enum(["all", ...studyStatusSchema.options]).catch("all"),
  sort: z.enum(["featured", "nearest", "farthest", "name"]).catch("featured"),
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

/** Our own galaxy is around us, so it has no distance in words. */
const HOME_GALAXY = "somon-yoli";

/** In light years, or undefined where the sources give no distance. */
function getDistance({ id, location, sunDistanceKm }: CatalogObject): number | undefined {
  if (id === HOME_GALAXY) return 0;
  const km = sunDistanceKm ?? parseKilometres(location);
  return km === undefined ? parseLightYears(location) : kmToLightYears(km);
}

/** Objects without a distance come last in both directions. */
function compareDistance(a: CatalogObject, b: CatalogObject, direction: 1 | -1): number {
  const [first, second] = [getDistance(a), getDistance(b)];
  if (first === undefined || second === undefined) {
    return Number(first === undefined) - Number(second === undefined);
  }
  return (first - second) * direction;
}

/** The page lists a selection. A search looks through every object of the atlas. */
const getCandidates = (search: string): readonly CatalogObject[] =>
  search
    ? searchCatalog(search)
        .filter(({ kind }) => kind !== "article")
        .map(({ id }) => getObjectById(id))
        .filter((object) => object !== undefined)
    : listedObjects;

/** "featured" keeps the order of the catalogue, or that of relevance while searching. */
export function queryCatalog({ q, kind, galaxy, status, sort }: ExploreQuery): CatalogObject[] {
  const matches = getCandidates(q.trim()).filter(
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
    case "nearest":
      return matches.sort((a, b) => compareDistance(a, b, 1));
    case "farthest":
      return matches.sort((a, b) => compareDistance(a, b, -1));
  }
}

/** One page, or every page up to it where more objects are added below. */
export function getVisible<T>(results: readonly T[], page: number, cumulative: boolean) {
  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const start = cumulative ? 0 : (current - 1) * PAGE_SIZE;
  return { page: current, pageCount, visible: results.slice(start, current * PAGE_SIZE) };
}
