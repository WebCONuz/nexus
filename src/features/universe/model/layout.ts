import type { GalaxyId } from "@/entities/core";
import type { StarSystem } from "@/entities/star-system";
import { createRandom } from "@/shared/lib/random";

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

export const STAR_RADIUS = 0.2;
export const MOON_RADIUS = 0.022;
const MOON_DISTANCE = 0.2;

type ColourToken = `--${string}`;

/** How a world without textures is painted. */
export interface WorldLook {
  dark: ColourToken;
  mid: ColourToken;
  light: ColourToken;
  /** Gas giants have bands, rocky worlds have terrain. */
  banded: boolean;
  rings: boolean;
  radius: number;
}

const looks = {
  ash: look("--nx-nebula-navy", "--nx-text-500", "--nx-text-300", 0.05),
  cinder: look("--nx-void-black", "--nx-umbra", "--nx-umbra-300", 0.065),
  ocean: look("--nx-unknown", "--nx-aetherion", "--nx-text-100", 0.09),
  cobalt: look("--nx-unknown", "--nx-cosmic-indigo", "--nx-aetherion-300", 0.11, true),
  veil: look("--nx-nebula-navy-2", "--nx-veloris", "--nx-veloris-300", 0.075, true),
  amber: look("--nx-nebula-navy-2", "--nx-warning", "--nx-umbra-300", 0.13, true, true),
  rime: look("--nx-unknown", "--nx-aetherion-300", "--nx-text-100", 0.055),
} as const;

function look(
  dark: ColourToken,
  mid: ColourToken,
  light: ColourToken,
  radius: number,
  banded = false,
  rings = false,
): WorldLook {
  return { dark, mid, light, radius, banded, rings };
}

const lookByName: Readonly<Record<string, WorldLook>> = {
  Ash: looks.ash,
  Cinder: looks.cinder,
  "Aetherion Prime": looks.ocean,
  "Thalassa-4": looks.cobalt,
  Veil: looks.veil,
  Halcyon: looks.amber,
  Rime: looks.rime,
};
const anonymousLooks = [looks.ash, looks.cinder, looks.rime, looks.veil, looks.cobalt];

export interface World {
  /** Position from the star outwards, from 0. */
  index: number;
  /** Missing for worlds that are counted but not named. */
  numeral?: string;
  name?: string;
  planetId?: string;
  look: WorldLook;
  orbitRadius: number;
  /** Angle on the orbit at the start, in radians. */
  phase: number;
}

const hash = (text: string) => [...text].reduce((sum, char) => sum * 31 + char.charCodeAt(0), 7);

/** Every world the map draws around a star. */
export function getWorlds(system: StarSystem): World[] {
  const random = createRandom(hash(system.id));
  const bodies: Partial<StarSystem["orbits"][number]>[] = system.orbits.length
    ? system.orbits
    : Array.from({ length: system.planetCount ?? 0 }, () => ({}));
  return bodies.map((body, index) => ({
    ...body,
    index,
    look:
      (body.name && lookByName[body.name]) ||
      anonymousLooks[(index + hash(system.id)) % anonymousLooks.length] ||
      looks.ash,
    orbitRadius: 0.62 + index * 0.4,
    // Golden-angle steps keep neighbours apart.
    phase: index * 2.4 + random() * 0.6 + 0.9,
  }));
}

/** Outer edge of a system, with some air around the last orbit. */
export const getSystemRadius = (system: StarSystem) =>
  (getWorlds(system).at(-1)?.orbitRadius ?? 0.7) + 0.2;

const angularSpeed = (orbitRadius: number) => 0.006 / orbitRadius ** 1.5;

/** Position relative to the star after `seconds`. Outer worlds are slower, as Kepler says. */
export function getWorldOffset({ orbitRadius, phase }: World, seconds: number): Point {
  const angle = phase + angularSpeed(orbitRadius) * seconds;
  return [Math.cos(angle) * orbitRadius, 0, Math.sin(angle) * orbitRadius];
}

/** Position of a moon relative to its planet. */
export function getMoonOffset(seconds: number): Point {
  const angle = 0.5 + seconds * 0.02;
  return [Math.cos(angle) * MOON_DISTANCE, 0.02, Math.sin(angle) * MOON_DISTANCE];
}
