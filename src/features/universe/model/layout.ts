import type { GalaxyId } from "@/entities/core";
import { getMapPoint } from "@/entities/galaxy";

/**
 * Where everything is, in scene units. One space holds both scales: the galactic plane (XZ, with
 * the Milky Way at the origin) and, at the place of each star, its small system.
 */
export type Point = readonly [x: number, y: number, z: number];

export const HOME_GALAXY: GalaxyId = "somon-yoli";

export const regions: Record<GalaxyId, { position: Point; radius: number }> = {
  "somon-yoli": { position: [0, 0, 0], radius: 10 },
  andromeda: { position: [-12.6, 0, -12.4], radius: 4.4 },
  "messier-87": { position: [13.6, 0, -12.4], radius: 3.6 },
  "uzoq-koinot": { position: [11, 0, -28.7], radius: 3.6 },
};

/** Systems float above the disc. On its level the plane would cut through the planets. */
const SYSTEM_ALTITUDE = 1.1;

/** The only object outside the four galaxies. */
const distantPositions: Readonly<Record<string, Point>> = {
  "gildirak-galaktikasi": [-4, 0, -27],
};

export function getSitePosition(id: string): Point | undefined {
  const point = getMapPoint(id);
  const { radius } = regions[HOME_GALAXY];
  return point ? [point.x * radius, 0, point.y * radius] : distantPositions[id];
}

export function getSystemPosition(id: string): Point {
  const position = getSitePosition(id);
  if (!position) throw new Error(`No place on the map for star system "${id}"`);
  return [position[0], SYSTEM_ALTITUDE, position[2]];
}
