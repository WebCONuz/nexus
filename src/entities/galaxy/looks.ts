import type { GalaxyId } from "@/entities/core";

type ColourToken = `--${string}`;

/** Shape and colours of a galaxy drawn as points. The same galaxy looks the same in every scene. */
export interface GalaxyLook {
  arms: number;
  /** Total winding of an arm from core to rim, in radians. */
  twist: number;
  /** Scatter around the arms, relative to the radius. */
  spread: number;
  seed: number;
  colours: { core: ColourToken; arm: ColourToken; rim: ColourToken };
}

export const galaxyLooks: Readonly<Record<GalaxyId, GalaxyLook>> = {
  "somon-yoli": {
    arms: 4,
    twist: 5.4,
    spread: 0.09,
    seed: 4,
    colours: { core: "--nx-text-100", arm: "--nx-aetherion-300", rim: "--nx-aetherion" },
  },
  andromeda: {
    arms: 3,
    twist: 3.2,
    spread: 0.16,
    seed: 12,
    colours: { core: "--nx-text-100", arm: "--nx-veloris-300", rim: "--nx-veloris" },
  },
  "messier-87": {
    arms: 2,
    twist: 4.2,
    spread: 0.12,
    seed: 7,
    colours: { core: "--nx-umbra-300", arm: "--nx-umbra-300", rim: "--nx-umbra" },
  },
  "uzoq-koinot": {
    arms: 2,
    twist: 1.5,
    spread: 0.34,
    seed: 2,
    colours: { core: "--nx-text-100", arm: "--nx-unknown-300", rim: "--nx-unknown" },
  },
};
