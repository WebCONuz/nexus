import { getObjectById } from "@/entities/catalog";
import { galaxies, getGalaxy, type PlaceCategory } from "@/entities/galaxy";
import { starSystems } from "@/entities/star-system";
import type { Layer } from "./focus";
import { getSitePosition, HOME_GALAXY, regions, type Point } from "./layout";

export interface MapMarker {
  id: string;
  name: string;
  /** Distance, or what kind of object it is. */
  note: string;
  category: PlaceCategory;
  position: Point;
  /** False when the map can only name the object: there is no record to open. */
  known: boolean;
}

const getPosition = (id: string): Point => {
  const position = getSitePosition(id);
  if (!position) throw new Error(`No place on the map for "${id}"`);
  return position;
};

const markers: Record<Layer, readonly MapMarker[]> = {
  galaxies: galaxies.map(({ id, galaxyId, name, survey }) => ({
    id,
    name,
    note: survey,
    category: "galaxy",
    position: regions[galaxyId].position,
    known: true,
  })),
  places: getGalaxy(HOME_GALAXY).places.map(({ id, name, note, category }) => ({
    id,
    name,
    note,
    category,
    position: getPosition(id),
    known: getObjectById(id) !== undefined,
  })),
  systems: starSystems.map(({ id, name, tag }) => ({
    id,
    name,
    note: tag,
    category: "star-system",
    position: getPosition(id),
    known: true,
  })),
};

export const getMarkers = (layer: Layer) => markers[layer];
