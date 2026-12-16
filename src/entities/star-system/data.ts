import type { StarSystem } from "./model";

const base = {
  kind: "star-system",
  galaxyId: "aetherion",
  onSignalRoute: false,
  orbits: [],
  timeline: [],
} as const satisfies Partial<StarSystem>;

/** `base` is readonly; records need their own mutable arrays to satisfy the schema type. */
function system(record: Omit<StarSystem, keyof typeof base> & Partial<StarSystem>): StarSystem {
  return { ...base, orbits: [], timeline: [], ...record };
}

export const starSystems: readonly StarSystem[] = [
  system({
    id: "lyra-vane",
    name: "Lyra-Vane",
    classification: "Yellow dwarf",
    starClass: "G2V",
    summary: "Origin point of the decoded signal route. Home of Aetherion Prime.",
    status: "explored",
    coordinates: { sector: "AE-04", ra: "21h 14m 08s", dec: "+34° 12′ 51″" },
    planetCount: 7,
    moonCount: 11,
    ageGyr: 4.7,
    onSignalRoute: true,
    orbits: [
      { numeral: "I", name: "Ash" },
      { numeral: "II", name: "Cinder" },
      { numeral: "III", name: "Aetherion Prime", planetId: "aetherion-prime" },
      { numeral: "IV", name: "Thalassa-4", planetId: "thalassa-4" },
      { numeral: "V", name: "Veil" },
      { numeral: "VI", name: "Halcyon", planetId: "halcyon" },
      { numeral: "VII", name: "Rime" },
    ],
    timeline: [
      {
        cycle: "2293.02",
        title: "Signal route traced to Lyra-Vane",
        description:
          "Phase analysis points the NX-0001 lattice at a G2 star in Aetherion’s inner arm.",
      },
      {
        cycle: "2294.07",
        title: "Aetherion Prime resolved",
        description: "First direct image of an ocean world inside the habitable zone.",
      },
      {
        cycle: "2295.11",
        title: "Beacon ruins found on Ilos",
        description: "Aether-era structures confirmed on the moon’s far side.",
      },
      {
        cycle: "2296.11",
        title: "System fully charted",
        description: "All seven planets catalogued. Lyra-Vane opened to Explorers.",
      },
    ],
  }),
  system({
    id: "kepler-vane-array",
    name: "Kepler-Vane Array",
    classification: "Listening array",
    summary: "The instrument that first logged the NX-0001 pulse.",
    status: "explored",
    coordinates: { sector: "AE-01" },
    onSignalRoute: true,
  }),
  system({
    id: "tessaly",
    name: "Tessaly",
    classification: "Orange dwarf",
    starClass: "K1V",
    summary: "A quiet orange dwarf with five planets and eight moons.",
    status: "explored",
    coordinates: { sector: "AE-09" },
    planetCount: 5,
    moonCount: 8,
  }),
  system({
    id: "orrin",
    name: "Orrin",
    classification: "White main-sequence",
    starClass: "A0V",
    summary: "A bright white star with four planets, only partly surveyed.",
    status: "partial",
    coordinates: { sector: "AE-07" },
    planetCount: 4,
    moonCount: 1,
  }),
  system({
    id: "hollowmere",
    name: "Hollowmere",
    classification: "Red dwarf binary",
    starClass: "M4",
    summary: "Two red dwarfs and three silent planets. No survey has returned.",
    status: "uncharted",
    coordinates: { sector: "AE-13" },
    planetCount: 3,
    moonCount: 0,
  }),
  system({
    id: "saffra",
    name: "Saffra",
    classification: "Star system",
    summary: "A charted waypoint in the outer arm of Aetherion.",
    status: "explored",
    coordinates: { sector: "AE-19" },
  }),
  system({
    id: "ardent-reach",
    name: "Ardent Reach",
    classification: "Star system",
    summary: "A partly surveyed system beyond the inner arm.",
    status: "partial",
    coordinates: { sector: "AE-15" },
  }),
  system({
    id: "mirelle",
    name: "Mirelle",
    classification: "Star system",
    summary: "A charted system near the edge of the mapped region.",
    status: "explored",
    coordinates: { sector: "AE-22" },
  }),
  system({
    id: "vessa",
    name: "Vessa",
    classification: "Star system",
    summary: "A system on the survey list, waiting for its second pass.",
    status: "partial",
  }),
  system({
    id: "corvane",
    name: "Corvane",
    classification: "Star system",
    summary: "Known from telemetry alone.",
    status: "uncharted",
  }),
  system({
    id: "ithil-gate",
    name: "Ithil Gate",
    classification: "Star system",
    summary: "The last charted stop before the outer dark.",
    status: "explored",
  }),
];
