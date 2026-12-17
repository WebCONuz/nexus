import { articles, getCategoryLabel } from "@/entities/article";
import { createFinder, kindLabels, type ObjectKind } from "@/entities/core";
import { skyObjects } from "@/entities/deep-sky";
import { galaxies } from "@/entities/galaxy";
import { planets } from "@/entities/planet";
import { starSystems } from "@/entities/star-system";
import { routes } from "@/shared/config/routes";
import { content } from "@/shared/content";
import { messages } from "@/shared/i18n";
import type { CatalogObject } from "./model";

export const catalog: readonly CatalogObject[] = [
  ...galaxies,
  ...starSystems,
  ...planets,
  ...skyObjects,
];

export const getObjectById = createFinder(catalog);

/** The objects that the catalogue page lists, in the order of the design. Search finds the rest. */
export const listedObjects: readonly CatalogObject[] = content.catalog.map(({ id }) => {
  const object = getObjectById(id);
  if (!object) throw new Error(`No record for "${id}" in the catalogue`);
  return object;
});

/** The others open in the preview of the catalogue. */
export const hasOwnPage = (object: CatalogObject) =>
  object.kind === "galaxy" ||
  object.kind === "planet" ||
  (object.kind === "star-system" && object.orbits.length > 0);

/** Where the details of an object are. */
export function getObjectHref(object: CatalogObject): string {
  if (!hasOwnPage(object)) return routes.explorePreview(object.id);
  if (object.kind === "galaxy") return routes.galaxy(object.id);
  return object.kind === "planet" ? routes.planet(object.id) : routes.system(object.id);
}

/** Declared relations first, then objects of the same kind. */
export function getRelatedObjects(object: CatalogObject, limit = 4): CatalogObject[] {
  const declared = object.relatedIds.map(getObjectById).filter((related) => related !== undefined);
  const others = catalog.filter(
    (other) => other.kind === object.kind && other.id !== object.id && !declared.includes(other),
  );
  return [...declared, ...others].slice(0, limit);
}

export interface SearchRecord {
  id: string;
  title: string;
  /** "Sayyora · Muz gigant" */
  subtitle: string;
  /** Other names and catalogue codes. */
  keywords: string[];
  href: string;
  kind: ObjectKind | "article";
}

export const searchIndex: readonly SearchRecord[] = [
  ...catalog.map((object): SearchRecord => ({
    id: object.id,
    title: object.name,
    subtitle: [...new Set([kindLabels[object.kind].one, object.classification])].join(" · "),
    keywords: [...object.aliases, object.classification, object.location],
    href: getObjectHref(object),
    kind: object.kind,
  })),
  ...articles.map((article): SearchRecord => ({
    id: article.id,
    title: article.title,
    subtitle: `${messages.encyclopedia.name} · ${getCategoryLabel(article.category)}`,
    keywords: [article.subtitle],
    href: routes.article(article.id),
    kind: "article",
  })),
];
