import { anomalies } from "@/entities/anomaly";
import { artifacts } from "@/entities/artifact";
import type { CatalogObject } from "@/entities/catalog";
import { galaxies } from "@/entities/galaxy";
import { starSystems } from "@/entities/star-system";
import type { Layer } from "./focus";
import { getMarkerPosition, getSitePosition, regions, type Point } from "./layout";

export interface MapMarker {
  object: CatalogObject;
  position: Point;
}

const place = (object: CatalogObject): MapMarker => ({
  object,
  position: getSitePosition(object.id) ?? regions[object.galaxyId].position,
});

const markers: Record<Layer, readonly MapMarker[]> = {
  galaxies: galaxies.map(place),
  systems: starSystems.map((object) => ({ object, position: getMarkerPosition(object.id) })),
  anomalies: anomalies.map(place),
  artifacts: artifacts.map(place),
};

export const getMarkers = (layer: Layer) => markers[layer];
