import { planetTextures, type PlanetTextures } from "@/shared/config/assets";
import { degrees } from "@/shared/lib/angle";

/** A body as a textured sphere. The same one looks the same in every scene. */
export interface PlanetLook {
  textures: PlanetTextures;
  /** Missing for bodies without air. */
  atmosphere?: { colour: `--${string}`; intensity: number };
  /** Tilt of the axis towards the viewer, first longitude, and lean, in radians. */
  rotation: readonly [number, number, number];
  /** Ringed planets are smaller, so the rings fit the frame. */
  radius: number;
  /** Opacity of the clouds above the surface. */
  cloudiness: number;
  /** Height of the relief. Gas and cloud tops have none. */
  relief: number;
}

/** `lean` is the real tilt of the axis in degrees. */
const look = (
  id: keyof typeof planetTextures,
  lean: number,
  rest: Partial<PlanetLook> = {},
): PlanetLook => ({
  textures: planetTextures[id],
  rotation: [0.12, 0, degrees(-lean)],
  radius: 1,
  cloudiness: 0,
  relief: 0,
  ...rest,
});

const planetLooks = {
  merkuriy: look("merkuriy", 0, { relief: 0.6 }),
  // Venus turns the other way round, which is the same as standing on its head.
  venera: look("venera", 3, { atmosphere: { colour: "--nx-warning", intensity: 0.5 } }),
  yer: look("yer", 23.4, {
    atmosphere: { colour: "--nx-aetherion-300", intensity: 0.9 },
    // Africa and Antarctica face the viewer, as in the photograph of Apollo 17.
    rotation: [-0.35, degrees(-110), degrees(-23.4)],
    cloudiness: 0.75,
    relief: 0.25,
  }),
  mars: look("mars", 25.2, {
    atmosphere: { colour: "--nx-umbra-300", intensity: 0.35 },
    relief: 0.5,
  }),
  yupiter: look("yupiter", 3.1, { atmosphere: { colour: "--nx-umbra-300", intensity: 0.3 } }),
  saturn: look("saturn", 26.7, {
    atmosphere: { colour: "--nx-warning", intensity: 0.35 },
    rotation: [0.36, 0, degrees(-20)],
    radius: 0.5,
  }),
  uran: look("uran", 97.8, { atmosphere: { colour: "--nx-aetherion-300", intensity: 0.5 } }),
  neptun: look("neptun", 28.3, { atmosphere: { colour: "--nx-aetherion", intensity: 0.8 } }),
  oy: look("oy", 1.5, { relief: 0.6 }),
  "hd-85512-b": look("hd-85512-b", 18, {
    atmosphere: { colour: "--nx-aetherion-300", intensity: 0.9 },
    // The yaw starts on the most detailed part of the texture.
    rotation: [0.12, Math.PI, degrees(-18)],
    cloudiness: 0.7,
    relief: 0.5,
  }),
} as const satisfies Record<string, PlanetLook>;

/** Every planet has a look. A test in features/planet checks it. */
export function getPlanetLook(id: string): PlanetLook {
  const found: PlanetLook | undefined = planetLooks[id as keyof typeof planetLooks];
  if (!found) throw new Error(`No look for planet "${id}"`);
  return found;
}
