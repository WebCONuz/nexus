export type AssetFolder = "planets" | "galaxies" | "backdrops" | "anomalies" | "artifacts";
export type AssetLicence = "Public domain" | "CC BY 2.0" | "CC BY 4.0";

export interface AssetDefinition {
  folder: AssetFolder;
  /** File name on Wikimedia Commons, without the `File:` prefix. */
  commonsFile: string;
  /** Exported width in px, from the recommendations in design/ASSETS.md. */
  width: number;
  licence: AssetLicence;
  credit: string;
  usedFor: string;
  /** `object-position` that keeps the subject in frame when the image is cropped. */
  position?: string;
}

/** Typed mirror of design/ASSETS.md. assets.test.ts fails when the two drift apart. */
export const assets = {
  hero2: {
    folder: "planets",
    commonsFile: "HD 85512 b (Artists's impression).jpg",
    width: 2400,
    licence: "CC BY 4.0",
    credit: "ESO/M. Kornmesser",
    usedFor: "Aetherion Prime",
  },
  aeth: {
    folder: "galaxies",
    commonsFile: "Webb Inspects the Heart of the Phantom Galaxy.jpg",
    width: 2048,
    licence: "CC BY 2.0",
    credit: "NASA's James Webb Space Telescope",
    usedFor: "Aetherion galaxy",
  },
  vel: {
    folder: "galaxies",
    commonsFile: "Orion Nebula - Hubble 2006 mosaic.jpg",
    width: 2048,
    licence: "Public domain",
    credit: "NASA, ESA, M. Robberto (STScI/ESA) and the Hubble Orion Treasury Project Team",
    usedFor: "Veloris galaxy, Kaelith Nebula",
  },
  umb: {
    folder: "galaxies",
    commonsFile: "Pillars of Creation (NIRCam Image).jpg",
    width: 2048,
    licence: "Public domain",
    credit: "NASA, ESA, CSA, STScI; processing: Joseph DePasquale",
    usedFor: "Umbra galaxy",
  },
  unk: {
    folder: "galaxies",
    commonsFile: "NASA-HS201427a-HubbleUltraDeepField2014-20140603.jpg",
    width: 2048,
    licence: "Public domain",
    credit: "NASA, ESA, H. Teplitz, M. Rafelski, A. Koekemoer et al.",
    usedFor: "Unknown galaxy",
  },
  cliffs: {
    folder: "backdrops",
    commonsFile: "NASA’s Webb Reveals Cosmic Cliffs, Glittering Landscape of Star Birth.jpg",
    width: 2400,
    licence: "Public domain",
    credit: "NASA, ESA, CSA, STScI",
    usedFor: "First Signal backdrop, Explore header, The Aether",
  },
  bh: {
    folder: "anomalies",
    commonsFile:
      "Black Hole Desktop & Phone Wallpapers (SVS14146 - BH accretion disk viz desktop).png",
    width: 1600,
    licence: "Public domain",
    credit: "NASA's Scientific Visualization Studio",
    usedFor: "The Hollow Eye",
  },
  oum: {
    folder: "artifacts",
    commonsFile: "Artist’s impression of the interstellar asteroid `Oumuamua.jpg",
    width: 1600,
    licence: "CC BY 4.0",
    credit: "ESA/Hubble, NASA, ESO, M. Kornmesser",
    usedFor: "The Vey Shard",
  },
  crescent: {
    folder: "planets",
    commonsFile: "Artist’s impression of the exoplanet WASP-19b.jpg",
    width: 1600,
    licence: "CC BY 4.0",
    credit: "ESO/M. Kornmesser",
    usedFor: "Cinder Reach",
    position: "85% 50%",
  },
  neptune: {
    folder: "planets",
    commonsFile: "Neptune Full.jpg",
    width: 2048,
    licence: "Public domain",
    credit: "NASA",
    usedFor: "Thalassa-4, Final CTA horizon, Explorer avatar",
  },
  venus: {
    folder: "planets",
    commonsFile: "Venus as captured by Mariner 10 (cropped).jpg",
    width: 1600,
    licence: "Public domain",
    credit: "NASA",
    usedFor: "Seraph-9, Ilos",
  },
  ring: {
    folder: "anomalies",
    commonsFile: "Southern Ring Nebula by Webb Telescope (2022).jpg",
    width: 1600,
    licence: "Public domain",
    credit: "NASA, ESA, CSA, STScI",
    usedFor: "Halo of Sirel, Codex header",
  },
  cartwheel: {
    folder: "anomalies",
    commonsFile: "Cartwheel Galaxy (NIRCam and MIRI Composite Image) (weic2211a).jpeg",
    width: 1600,
    licence: "Public domain",
    credit: "NASA, ESA, CSA, STScI",
    usedFor: "Wheel of Oran",
  },
  milky: {
    folder: "backdrops",
    commonsFile: "ESO - Milky Way.jpg",
    width: 2400,
    licence: "CC BY 4.0",
    credit: "ESO/S. Brunier",
    usedFor: "Profile cover",
  },
  hero: {
    folder: "planets",
    commonsFile: "PIA17172 Saturn eclipse mosaic bright crop (cropped).jpg",
    width: 1600,
    licence: "Public domain",
    credit: "NASA / JPL-Caltech / Space Science Institute",
    usedFor: "Halcyon",
  },
} as const satisfies Record<string, AssetDefinition>;

export type AssetKey = keyof typeof assets;
export const assetKeys = Object.keys(assets) as AssetKey[];

/** The one place where domain ids meet artwork. Entities without a render fall back by galaxy. */
const entityArtwork: Readonly<Record<string, AssetKey>> = {
  aetherion: "aeth",
  veloris: "vel",
  umbra: "umb",
  unknown: "unk",
  "kaelith-nebula": "vel",
  "aetherion-prime": "hero2",
  "thalassa-4": "neptune",
  "cinder-reach": "crescent",
  "seraph-9": "venus",
  halcyon: "hero",
  ilos: "venus",
  "the-hollow-eye": "bh",
  "wheel-of-oran": "cartwheel",
  "halo-of-sirel": "ring",
  "the-vey-shard": "oum",
  "monolith-of-vey": "venus",
  "the-aether": "cliffs",
};

export interface PlanetTextures {
  albedo: string;
  clouds: string;
  thermal: string;
  /** Light the surface gives off, on black. */
  glow?: string;
  /** Strip from the inner to the outer edge of the rings. */
  rings?: string;
}

const surfaceMaps = (id: string): PlanetTextures => ({
  albedo: `/assets/textures/${id}-albedo.webp`,
  clouds: `/assets/textures/${id}-clouds.webp`,
  thermal: `/assets/textures/${id}-thermal.webp`,
});

/** Equirectangular maps by planet id, built by `npm run assets` for PlanetSphere. */
export const planetTextures = {
  "aetherion-prime": surfaceMaps("aetherion-prime"),
  "thalassa-4": surfaceMaps("thalassa-4"),
  "seraph-9": surfaceMaps("seraph-9"),
  "cinder-reach": {
    ...surfaceMaps("cinder-reach"),
    glow: "/assets/textures/cinder-reach-glow.webp",
  },
  halcyon: { ...surfaceMaps("halcyon"), rings: "/assets/textures/halcyon-rings.webp" },
} as const satisfies Record<string, PlanetTextures>;

/** Colour tokens of the thermal maps, cold to hot. The legend shows the same ramp. */
export const thermalRamp = [
  "--nx-nebula-navy",
  "--nx-cosmic-indigo",
  "--nx-veloris",
  "--nx-umbra",
  "--nx-warning",
  "--nx-text-100",
] as const;

export interface Artwork {
  src: string;
  position: string;
}

export function getAsset(key: AssetKey): Artwork {
  const asset: AssetDefinition = assets[key];
  return {
    src: `/assets/${asset.folder}/${key}.webp`,
    position: asset.position ?? "50% 50%",
  };
}

export function getEntityArtwork(entityId: string, galaxyId?: string): Artwork {
  const key = entityArtwork[entityId] ?? (galaxyId ? entityArtwork[galaxyId] : undefined) ?? "unk";
  return getAsset(key);
}

export function getCommonsUrl(asset: AssetDefinition): string {
  return `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(asset.commonsFile.replaceAll(" ", "_"))}`;
}
