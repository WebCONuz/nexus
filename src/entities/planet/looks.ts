import { planetTextures, type PlanetTextures } from "@/shared/config/assets";
import { degrees } from "@/shared/lib/angle";

/** A planet as a textured sphere. The same planet looks the same in every scene. */
export interface PlanetLook {
  textures: PlanetTextures;
  atmosphere: { colour: `--${string}`; intensity: number };
  /** Tilt of the axis towards the viewer, first longitude, and lean, in radians. */
  rotation: readonly [number, number, number];
  /** Ringed planets are smaller, so the rings fit the frame. */
  radius: number;
  /** Opacity of the clouds above the natural surface. */
  cloudiness: number;
}

const planetLooks = {
  "aetherion-prime": {
    textures: planetTextures["aetherion-prime"],
    atmosphere: { colour: "--nx-aetherion-300", intensity: 0.9 },
    // The yaw starts on the most detailed part of the texture.
    rotation: [0.12, Math.PI, degrees(-18)],
    radius: 1,
    cloudiness: 0.7,
  },
  "thalassa-4": {
    textures: planetTextures["thalassa-4"],
    atmosphere: { colour: "--nx-aetherion", intensity: 0.8 },
    rotation: [0.1, degrees(-90), degrees(-28)],
    radius: 1,
    cloudiness: 0.5,
  },
  "seraph-9": {
    textures: planetTextures["seraph-9"],
    atmosphere: { colour: "--nx-veloris-300", intensity: 0.9 },
    rotation: [0.15, degrees(-90), degrees(-12)],
    radius: 1,
    cloudiness: 0.25,
  },
  "cinder-reach": {
    textures: planetTextures["cinder-reach"],
    atmosphere: { colour: "--nx-umbra", intensity: 0.8 },
    rotation: [0.1, degrees(-50), degrees(-8)],
    radius: 1,
    cloudiness: 0.16,
  },
  halcyon: {
    textures: planetTextures.halcyon,
    atmosphere: { colour: "--nx-warning", intensity: 0.45 },
    rotation: [0.36, 0, degrees(-20)],
    radius: 0.5,
    cloudiness: 0.2,
  },
} as const satisfies Record<string, PlanetLook>;

/** Every charted planet has a look. A test in features/planet checks it. */
export function getPlanetLook(planetId: string): PlanetLook {
  const look: PlanetLook | undefined = planetLooks[planetId as keyof typeof planetLooks];
  if (!look) throw new Error(`No look for planet "${planetId}"`);
  return look;
}
