import type { GalaxyId } from "@/entities/core";

/**
 * Where everything is, in scene units. One space holds both scales: the galactic plane (XZ, with
 * Aetherion at the origin and a radius of 10) and, at the place of each marker, its small system.
 */
export type Point = readonly [x: number, y: number, z: number];

export const regions: Record<GalaxyId, { position: Point; radius: number }> = {
  aetherion: { position: [0, 0, 0], radius: 10 },
  veloris: { position: [-12.6, 0, -12.4], radius: 4.4 },
  umbra: { position: [13.6, 0, -12.4], radius: 3.6 },
  unknown: { position: [11, 0, -28.7], radius: 3.6 },
};

/** Light-years per scene unit: Aetherion is 100,000 ly across. */
export const LIGHT_YEARS_PER_UNIT = 5000;

const systemPositions: Readonly<Record<string, Point>> = {
  "lyra-vane": [1.36, 0, -2.2],
  "kepler-vane-array": [-2.4, 0, 1.5],
  orrin: [2.7, 0, 3],
  tessaly: [-4.6, 0, -2.6],
  hollowmere: [4.6, 0, 0.7],
  "ardent-reach": [-0.7, 0, 5.9],
  saffra: [-6.1, 0, 3.7],
  mirelle: [3.7, 0, 6.3],
  vessa: [5.2, 0, -5],
  corvane: [-2.2, 0, -6.4],
  "ithil-gate": [7.9, 0, 4.2],
};

/** Systems float above the disc. On its level the plane would cut through the planets. */
const SYSTEM_ALTITUDE = 1.1;

export function getMarkerPosition(systemId: string): Point {
  const position = systemPositions[systemId];
  if (!position) throw new Error(`No place on the map for star system "${systemId}"`);
  return position;
}

export function getSystemPosition(id: string): Point {
  const [x, , z] = getMarkerPosition(id);
  return [x, SYSTEM_ALTITUDE, z];
}

/** Anomalies, artifacts and the planets outside a charted system. */
const sitePositions: Readonly<Record<string, Point>> = {
  "halo-of-sirel": [-7.4, 0, -0.6],
  "monolith-of-vey": [1.9, 0, -2.6],
  "wheel-of-oran": [-15, 0, -14],
  "seraph-9": [-10.6, 0, -10.6],
  "the-hollow-eye": [13.6, 0, -12.4],
  "cinder-reach": [15.6, 0, -11],
  "the-vey-shard": [11, 0, -28.7],
};

export const getSitePosition = (id: string): Point | undefined => sitePositions[id];
