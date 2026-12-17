import { createRandom } from "@/shared/lib/random";
import type { StarSystem } from "./model";

/**
 * A star system as a model: orbits on the XZ plane around a star at the origin. Sizes are not to
 * scale. The same system looks the same in every scene.
 */
type Offset = readonly [x: number, y: number, z: number];
type ColourToken = `--${string}`;

export const STAR_RADIUS = 0.2;
export const MOON_RADIUS = 0.022;
const MOON_DISTANCE = 0.14;
/** Evenly spaced: on a true scale the inner planets would touch the Sun. */
const ORBIT_STEP = 0.36;

/** By the first letter of the spectral class: G is yellow-white, M is red. */
const starColours: Readonly<Record<string, ColourToken>> = {
  A: "--nx-text-100",
  G: "--nx-warning",
  K: "--nx-umbra-300",
  M: "--nx-umbra",
};

export const getStarColour = ({ spectral }: Pick<StarSystem, "spectral">): ColourToken =>
  starColours[spectral.charAt(0)] ?? "--nx-aetherion-300";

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

/** Order of size as in nature, squeezed so that Mercury is still visible beside Jupiter. */
const looksByPlanet: Readonly<Record<string, WorldLook>> = {
  merkuriy: look("--nx-nebula-navy", "--nx-text-500", "--nx-text-300", 0.042),
  venera: look("--nx-nebula-navy-2", "--nx-warning", "--nx-text-100", 0.07),
  yer: look("--nx-unknown", "--nx-aetherion", "--nx-text-100", 0.075),
  mars: look("--nx-void-black", "--nx-umbra", "--nx-umbra-300", 0.052),
  yupiter: look("--nx-nebula-navy-2", "--nx-umbra-300", "--nx-text-100", 0.15, true),
  saturn: look("--nx-nebula-navy-2", "--nx-warning", "--nx-text-100", 0.125, true, true),
  uran: look("--nx-unknown", "--nx-aetherion-300", "--nx-text-100", 0.1, true),
  neptun: look("--nx-unknown", "--nx-aetherion", "--nx-aetherion-300", 0.096, true),
};

/** Planets around other stars. Nobody has seen them, so their colours mean nothing. */
const anonymousLooks = [
  look("--nx-nebula-navy", "--nx-text-500", "--nx-text-300", 0.06),
  look("--nx-nebula-navy-2", "--nx-text-500", "--nx-text-100", 0.07),
  look("--nx-nebula-navy", "--nx-unknown-300", "--nx-text-300", 0.055),
] as const;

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

export interface World {
  /** Position from the star outwards, from 0. */
  index: number;
  /** Missing for planets of other stars. */
  numeral?: string;
  name?: string;
  planetId?: string;
  look: WorldLook;
  orbitRadius: number;
  /** Angle on the orbit at the start, in radians. */
  phase: number;
}

const hash = (text: string) => [...text].reduce((sum, char) => sum * 31 + char.charCodeAt(0), 7);

/** Every world drawn around a star. */
export function getWorlds(system: StarSystem): World[] {
  const random = createRandom(hash(system.id));
  const bodies: Partial<StarSystem["orbits"][number]>[] = system.orbits.length
    ? system.orbits
    : Array.from({ length: system.planetCount }, () => ({}));
  return bodies.map((body, index) => ({
    ...body,
    index,
    look:
      (body.planetId && looksByPlanet[body.planetId]) ||
      anonymousLooks[index % anonymousLooks.length] ||
      anonymousLooks[0],
    orbitRadius: 0.5 + index * ORBIT_STEP,
    // Golden-angle steps keep neighbours apart.
    phase: index * 2.4 + random() * 0.6 + 0.9,
  }));
}

/** Outer edge of a system, with some air around the last orbit. */
export const getSystemRadius = (system: StarSystem) =>
  (getWorlds(system).at(-1)?.orbitRadius ?? 0.7) + 0.2;

/** Moons that are drawn: only Earth and Mars have few enough to show them all. */
export const getMoonCount = ({ planetId }: World) =>
  planetId === "yer" ? 1 : planetId === "mars" ? 2 : 0;

const angularSpeed = (orbitRadius: number) => 0.006 / orbitRadius ** 1.5;

/** Position relative to the star after `seconds`. Outer worlds are slower, as Kepler says. */
export function getWorldOffset({ orbitRadius, phase }: World, seconds: number): Offset {
  const angle = phase + angularSpeed(orbitRadius) * seconds;
  return [Math.cos(angle) * orbitRadius, 0, Math.sin(angle) * orbitRadius];
}

/** Position of a moon relative to its planet. A second moon is nearer and faster. */
export function getMoonOffset(seconds: number, index = 0): Offset {
  const distance = MOON_DISTANCE * (1 - index * 0.28);
  const angle = 0.5 + index * 2.6 + seconds * 0.02 * (1 + index);
  return [Math.cos(angle) * distance, 0.02, Math.sin(angle) * distance];
}
