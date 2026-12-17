import { anomalies } from "@/entities/anomaly";
import { artifacts } from "@/entities/artifact";
import { codexEntries, getCodexCategoryLabel } from "@/entities/codex-entry";
import { createFinder, kindLabels, type ObjectKind } from "@/entities/core";
import { galaxies, getGalaxy } from "@/entities/galaxy";
import { moons } from "@/entities/moon";
import { planets } from "@/entities/planet";
import { starSystems } from "@/entities/star-system";
import { routes } from "@/shared/config/routes";
import type { CatalogObject } from "./model";

export const catalog: readonly CatalogObject[] = [
  ...galaxies,
  ...planets,
  ...anomalies,
  ...artifacts,
  ...moons,
  ...starSystems,
];

export const getObjectById = createFinder(catalog);

export const getObjectsByKind = (kind: ObjectKind) =>
  catalog.filter((object) => object.kind === kind);

/** The others open in the Explore preview. */
export const hasOwnPage = ({ kind }: CatalogObject) =>
  kind === "galaxy" || kind === "star-system" || kind === "planet";

/** Where "View details" leads. Objects without a page of their own open the Explore preview. */
export function getObjectHref(object: CatalogObject): string {
  switch (object.kind) {
    case "galaxy":
      return routes.galaxy(object.id);
    case "star-system":
      return routes.system(object.id);
    case "planet":
      return routes.planet(object.id);
    case "moon":
    case "anomaly":
    case "artifact":
      return routes.explorePreview(object.id);
  }
}

/** Declared relations first, then objects that share the galaxy. */
export function getRelatedObjects(object: CatalogObject, limit = 4): CatalogObject[] {
  const declared = ("relatedIds" in object ? object.relatedIds : [])
    .map(getObjectById)
    .filter((related) => related !== undefined);
  const neighbours = catalog.filter(
    (other) =>
      other.galaxyId === object.galaxyId && other.id !== object.id && !declared.includes(other),
  );
  return [...declared, ...neighbours].slice(0, limit);
}

export interface SearchRecord {
  id: string;
  title: string;
  /** "Planet · Lyra-Vane III" */
  subtitle: string;
  keywords: string[];
  href: string;
  kind: ObjectKind | "codex";
}

export const searchIndex: readonly SearchRecord[] = [
  ...catalog.map((object): SearchRecord => {
    const context =
      object.kind === "planet" && object.designation ? object.designation : object.classification;
    return {
      id: object.id,
      title: object.name,
      subtitle: `${kindLabels[object.kind].one} · ${context}`,
      keywords: [
        object.classification,
        getGalaxy(object.galaxyId).name,
        ...(object.coordinates ? [object.coordinates.sector] : []),
      ],
      href: getObjectHref(object),
      kind: object.kind,
    };
  }),
  ...codexEntries.map((entry): SearchRecord => ({
    id: entry.id,
    title: entry.title,
    subtitle: `Codex · ${getCodexCategoryLabel(entry.category)}`,
    keywords: [entry.category],
    href: routes.codexEntry(entry.id),
    kind: "codex",
  })),
];
