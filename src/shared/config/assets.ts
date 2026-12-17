export type AssetFolder = "planets" | "galaxies" | "backdrops" | "objects" | "artifacts";
export type AssetLicence =
  | "Public domain"
  | "Public domain (JPL)"
  | "CC BY 4.0"
  | "CC BY-SA 2.5"
  | "CC BY-SA 3.0"
  | "CC BY-SA 3.0 IGO"
  | "CC BY-SA 4.0";

/** What the credits page needs to know about a file from Wikimedia Commons. */
export interface CommonsSource {
  /** File name on Wikimedia Commons, without the `File:` prefix. */
  commonsFile: string;
  licence: AssetLicence;
  credit: string;
  /** What the picture shows, in Uzbek. */
  subject: string;
}

export interface AssetDefinition extends CommonsSource {
  folder: AssetFolder;
  /** Exported width in px. */
  width: number;
  /** `object-position` that keeps the subject in frame when the image is cropped. */
  position?: string;
  /** `contain` for pictures that lose their meaning when cropped. They stand on black. */
  fit?: "contain";
}

/** Typed mirror of design/ASSETS.md. assets.test.ts fails when the two drift apart. */
export const assets = {
  milky: {
    folder: "galaxies",
    commonsFile: "Artist’s impression of the Milky Way.jpg",
    width: 2048,
    licence: "Public domain",
    credit: "NASA/JPL-Caltech/ESO/R. Hurt",
    subject: "Somon yoʻli",
  },
  milkyband: {
    folder: "backdrops",
    commonsFile: "ESO - Milky Way.jpg",
    width: 2400,
    licence: "CC BY 4.0",
    credit: "ESO/S. Brunier",
    subject: "Osmondagi Somon yoʻli",
  },
  andro2: {
    folder: "galaxies",
    commonsFile: "Andromeda galaxy.jpg",
    width: 2048,
    licence: "Public domain",
    credit: "NASA/JPL-Caltech",
    subject: "Andromeda galaktikasi",
  },
  andro: {
    folder: "galaxies",
    commonsFile: "Andromeda galaxy - GALEX (rotated).jpg",
    width: 1600,
    licence: "Public domain",
    credit: "NASA/JPL-Caltech",
    subject: "Andromeda, ultrabinafsha surat",
  },
  m87bh: {
    folder: "galaxies",
    commonsFile: "Black hole - Messier 87 crop max res.jpg",
    width: 1600,
    licence: "CC BY 4.0",
    credit: "Event Horizon Telescope",
    subject: "Messier 87 markazidagi qora tuynuk",
  },
  sgra: {
    folder: "objects",
    commonsFile: "EHT Sagittarius A black hole.tif",
    width: 1600,
    licence: "CC BY 4.0",
    credit: "EHT Collaboration",
    subject: "Sagittarius A*",
    fit: "contain",
  },
  unk: {
    folder: "galaxies",
    commonsFile: "NASA-HS201427a-HubbleUltraDeepField2014-20140603.jpg",
    width: 2048,
    licence: "Public domain",
    credit: "NASA, ESA, H. Teplitz, M. Rafelski, A. Koekemoer et al.",
    subject: "Uzoq koinot (HUDF)",
  },
  cmb: {
    folder: "backdrops",
    commonsFile: "Cosmic Microwave Background (Planck-CMB-SMICA).jpg",
    width: 2400,
    licence: "CC BY 4.0",
    credit: "ESA and the Planck Collaboration",
    subject: "Relikt nurlanish xaritasi",
  },
  horn: {
    folder: "artifacts",
    commonsFile: "Holmdel Horn Antenna.jpg",
    width: 1600,
    licence: "CC BY-SA 3.0",
    credit: "Erik Dunham",
    subject: "Holmdel shox antennasi",
  },
  hero2: {
    folder: "planets",
    commonsFile: "HD 85512 b (Artists's impression).jpg",
    width: 2400,
    licence: "CC BY 4.0",
    credit: "ESO/M. Kornmesser",
    subject: "HD 85512 b",
  },
  sun: {
    folder: "planets",
    commonsFile: "SDO 20260810 000710 4096 0171 (AIA).jpg",
    width: 1600,
    licence: "Public domain",
    credit: "NASA/SDO, AIA, EVE, HMI science teams",
    subject: "Quyosh",
  },
  mercury: {
    folder: "planets",
    commonsFile: "Mercury in true color.jpg",
    width: 1600,
    licence: "Public domain",
    credit: "NASA/JHUAPL/Carnegie Institution of Washington",
    subject: "Merkuriy",
  },
  venus: {
    folder: "planets",
    commonsFile: "Venus as captured by Mariner 10 (cropped).jpg",
    width: 1600,
    licence: "Public domain",
    credit: "NASA",
    subject: "Venera",
  },
  earth: {
    folder: "planets",
    commonsFile: "The Blue Marble (remastered).jpg",
    width: 1600,
    licence: "Public domain",
    credit: "NASA / Apollo 17 crew",
    subject: "Yer",
  },
  moon: {
    folder: "planets",
    commonsFile: "FullMoon2010.jpg",
    width: 1600,
    licence: "CC BY-SA 3.0",
    credit: "Gregory H. Revera",
    subject: "Oy",
  },
  mars: {
    folder: "planets",
    commonsFile: "OSIRIS Mars true color.jpg",
    width: 1600,
    licence: "CC BY-SA 3.0 IGO",
    credit: "ESA & MPS for OSIRIS Team",
    subject: "Mars",
  },
  jupiter: {
    folder: "planets",
    commonsFile: "Jupiter in true color.jpg",
    width: 1600,
    licence: "Public domain",
    credit: "NASA",
    subject: "Yupiter",
  },
  saturn: {
    folder: "planets",
    commonsFile: "Saturn during Equinox.jpg",
    width: 1600,
    licence: "Public domain",
    credit: "NASA/JPL/Space Science Institute",
    subject: "Saturn",
  },
  uranus: {
    folder: "planets",
    commonsFile: "Uranus2.jpg",
    width: 1600,
    licence: "Public domain",
    credit: "NASA/JPL-Caltech",
    subject: "Uran",
  },
  neptune: {
    folder: "planets",
    commonsFile: "Neptune Full.jpg",
    width: 1600,
    licence: "Public domain",
    credit: "NASA",
    subject: "Neptun",
  },
  crescent: {
    folder: "planets",
    commonsFile: "Artist’s impression of the exoplanet WASP-19b.jpg",
    width: 1600,
    licence: "CC BY 4.0",
    credit: "ESO/M. Kornmesser",
    subject: "WASP-19b",
    position: "85% 50%",
  },
  vel: {
    folder: "objects",
    commonsFile: "Orion Nebula - Hubble 2006 mosaic.jpg",
    width: 1600,
    licence: "Public domain",
    credit: "NASA, ESA, M. Robberto (STScI/ESA), Hubble Orion Treasury Project Team",
    subject: "Orion tumanligi (M42)",
  },
  umb: {
    folder: "objects",
    commonsFile: "Pillars of Creation (NIRCam Image).jpg",
    width: 1600,
    licence: "Public domain",
    credit: "NASA, ESA, CSA, STScI; J. DePasquale",
    subject: "Yaratilish ustunlari",
    position: "50% 30%",
  },
  cliffs: {
    folder: "backdrops",
    commonsFile: "NASA’s Webb Reveals Cosmic Cliffs, Glittering Landscape of Star Birth.jpg",
    width: 2400,
    licence: "Public domain",
    credit: "NASA, ESA, CSA, STScI",
    subject: "Karina tumanligidagi Kosmik qoyalar",
  },
  ring: {
    folder: "objects",
    commonsFile: "Southern Ring Nebula by Webb Telescope (2022).jpg",
    width: 1600,
    licence: "Public domain",
    credit: "NASA, ESA, CSA, STScI",
    subject: "Janubiy halqa tumanligi",
  },
  cartwheel: {
    folder: "objects",
    commonsFile: "Cartwheel Galaxy (NIRCam and MIRI Composite Image) (weic2211a).jpeg",
    width: 1600,
    licence: "Public domain",
    credit: "NASA, ESA, CSA, STScI",
    subject: "Gʻildirak galaktikasi",
  },
  oum: {
    folder: "objects",
    commonsFile: "Artist’s impression of the interstellar asteroid `Oumuamua.jpg",
    width: 1600,
    licence: "CC BY 4.0",
    credit: "ESA/Hubble, NASA, ESO, M. Kornmesser",
    subject: "ʻOumuamua",
  },
  voyager: {
    folder: "artifacts",
    commonsFile: "Artist concept of Voyager 1 entering interstellar space (PIA17462).jpg",
    width: 1600,
    licence: "Public domain (JPL)",
    credit: "NASA/JPL-Caltech",
    subject: "Voyager 1",
    position: "60% 50%",
  },
  jwst: {
    folder: "artifacts",
    commonsFile: "JWST spacecraft model 1.png",
    width: 1600,
    licence: "Public domain",
    credit: "NASA",
    subject: "Jeyms Uebb teleskopi",
  },
  hubble: {
    folder: "artifacts",
    commonsFile: "View of Hubble after Being Released from the Shuttle Atlantis (28223588012).jpg",
    width: 1600,
    licence: "Public domain",
    credit: "NASA",
    subject: "Hubble teleskopi",
  },
  ulugbek: {
    folder: "artifacts",
    commonsFile: "Cross-sectional Model of the Ulugh Beg Observatory and its Great Sextant.jpg",
    width: 1600,
    licence: "CC BY-SA 4.0",
    credit: "Abdullayev uz",
    subject: "Samarqand rasadxonasi maketi",
  },
  ulugbek2: {
    folder: "artifacts",
    commonsFile: "Ulugh Beg observatory.JPG",
    width: 1600,
    licence: "CC BY-SA 2.5",
    credit: "Alaexis",
    subject: "Samarqand rasadxonasi",
  },
} as const satisfies Record<string, AssetDefinition>;

export type AssetKey = keyof typeof assets;
export const assetKeys = Object.keys(assets) as AssetKey[];
export const isAssetKey = (key: string): key is AssetKey => key in assets;

export interface PlanetTextures {
  /** The surface, or the cloud tops where nothing else can be seen. */
  albedo: string;
  /** Clouds above the surface. */
  clouds?: string;
  /** The night side with the lights of cities. */
  night?: string;
  /** Strip from the inner to the outer edge of the rings. */
  rings?: string;
}

const texture = (name: string) => `/assets/textures/${name}.webp`;

/** Equirectangular maps by object id, built by `npm run assets` for PlanetSphere. */
export const planetTextures = {
  merkuriy: { albedo: texture("merkuriy-albedo") },
  venera: { albedo: texture("venera-albedo") },
  yer: {
    albedo: texture("yer-albedo"),
    clouds: texture("yer-clouds"),
    night: texture("yer-night"),
  },
  mars: { albedo: texture("mars-albedo") },
  yupiter: { albedo: texture("yupiter-albedo") },
  saturn: { albedo: texture("saturn-albedo"), rings: texture("saturn-rings") },
  uran: { albedo: texture("uran-albedo") },
  neptun: { albedo: texture("neptun-albedo") },
  oy: { albedo: texture("oy-albedo") },
  quyosh: { albedo: texture("quyosh-albedo") },
  "hd-85512-b": { albedo: texture("hd-85512-b-albedo"), clouds: texture("hd-85512-b-clouds") },
} as const satisfies Record<string, PlanetTextures>;

const map = (file: string, subject: string): CommonsSource => ({
  commonsFile: `Solarsystemscope texture ${file}`,
  licence: "CC BY 4.0",
  credit: "Solar System Scope",
  subject,
});

/**
 * Survey maps that wrap around the 3D planets. A photograph shows one side only, so it cannot be
 * used for that. They are not part of design/ASSETS.md.
 */
export const textureSources = {
  "merkuriy-albedo": map("8k mercury.jpg", "Merkuriy: 3D xarita"),
  "venera-albedo": map("4k venus atmosphere.jpg", "Venera: 3D xarita"),
  "yer-albedo": map("8k earth daymap.jpg", "Yer: 3D xarita"),
  "yer-clouds": map("8k earth clouds.jpg", "Yer: bulutlar"),
  "yer-night": map("8k earth nightmap.jpg", "Yer: tungi chiroqlar"),
  "mars-albedo": map("8k mars.jpg", "Mars: 3D xarita"),
  "yupiter-albedo": map("8k jupiter.jpg", "Yupiter: 3D xarita"),
  "saturn-albedo": map("8k saturn.jpg", "Saturn: 3D xarita"),
  "saturn-rings": map("8k saturn ring alpha.png", "Saturn halqalari"),
  "uran-albedo": map("2k uranus.jpg", "Uran: 3D xarita"),
  "neptun-albedo": map("2k neptune.jpg", "Neptun: 3D xarita"),
  "oy-albedo": map("8k moon.jpg", "Oy: 3D xarita"),
  "quyosh-albedo": map("8k sun.jpg", "Quyosh: 3D xarita"),
} as const satisfies Record<string, CommonsSource>;

export interface Artwork {
  src: string;
  position: string;
  fit: "cover" | "contain";
}

export function getAsset(key: AssetKey): Artwork {
  const asset: AssetDefinition = assets[key];
  return {
    src: `/assets/${asset.folder}/${key}.webp`,
    position: asset.position ?? "50% 50%",
    fit: asset.fit ?? "cover",
  };
}

export function getCommonsUrl({ commonsFile }: CommonsSource): string {
  return `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(commonsFile.replaceAll(" ", "_"))}`;
}
