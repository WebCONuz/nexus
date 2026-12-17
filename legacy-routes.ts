/**
 * Addresses from before the atlas showed the real universe. next.config.ts redirects them, and
 * src/shared/content/content.test.ts makes sure that the old names are gone from the code.
 */
const planets = {
  "aetherion-prime": "/planet/yer",
  "thalassa-4": "/planet/neptun",
  "seraph-9": "/planet/venera",
  "cinder-reach": "/explore?object=wasp-19b",
  halcyon: "/planet/saturn",
} as const;

const galaxies = {
  aetherion: "/galaxy/somon-yoli",
  veloris: "/galaxy/andromeda",
  umbra: "/galaxy/messier-87",
  unknown: "/galaxy/uzoq-koinot",
} as const;

const articles = {
  "the-aether": "/ensiklopediya/mirzo-ulugbek",
  "archive-worlds": "/planet/yer",
  "the-vey-relics": "/ensiklopediya/oltin-plastinka",
  "lensing-navigation": "/ensiklopediya/gravitatsion-linza",
  "the-veloris-collision": "/ensiklopediya/gildirak-toqnashuvi",
  "stellar-exhalation": "/ensiklopediya/sayyorasimon-tumanlik",
  "beacon-network": "/ensiklopediya/holmdel-antennasi",
  "the-quiet": "/ensiklopediya/katta-portlash",
  "nx-0001-signal": "/ensiklopediya/relikt-nurlanish",
} as const;

/** Objects that were only named in a query: `?object=` in the catalogue, `?focus=` on the map. */
export const legacyObjects = {
  ...Object.fromEntries(
    Object.entries({ ...planets, ...galaxies }).map(([id, path]) => [
      id,
      path.split(/[/=]/).at(-1) ?? "",
    ]),
  ),
  "lyra-vane": "quyosh-tizimi",
  ilos: "oy",
  "the-hollow-eye": "sagittarius-a",
  "wheel-of-oran": "gildirak-galaktikasi",
  "halo-of-sirel": "janubiy-halqa",
  "the-vey-shard": "oumuamua",
  "monolith-of-vey": "voyager-1",
};

const under = (base: string, targets: Readonly<Record<string, string>>) =>
  Object.entries(targets).map(([id, destination]) => ({ source: `${base}/${id}`, destination }));

export const legacyRedirects = [
  ...under("/planet", planets),
  ...under("/galaxy", galaxies),
  { source: "/system/:id((?!quyosh-tizimi$).*)", destination: "/system/quyosh-tizimi" },
  { source: "/codex", destination: "/ensiklopediya" },
  ...under("/codex", articles),
  { source: "/codex/:id*", destination: "/ensiklopediya" },
  ...[
    { path: "/explore", key: "object" },
    { path: "/universe", key: "focus" },
  ].flatMap(({ path, key }) =>
    Object.entries(legacyObjects).map(([id, next]) => ({
      source: path,
      has: [{ type: "query" as const, key, value: id }],
      destination: `${path}?${key}=${next}`,
    })),
  ),
].map((redirect) => ({ ...redirect, statusCode: 301 as const }));
