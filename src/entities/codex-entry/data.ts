import type { CodexCategory, CodexEntry, KnowledgeGraph } from "./model";

/** Archive-wide totals shown next to each category. */
export const codexCategories: readonly { id: CodexCategory; label: string; total: number }[] = [
  { id: "celestial-body", label: "Celestial Bodies", total: 1204 },
  { id: "civilization", label: "Galactic Civilizations", total: 86 },
  { id: "phenomenon", label: "Cosmic Phenomena", total: 412 },
  { id: "artifact", label: "Ancient Artifacts", total: 37 },
  { id: "technology", label: "Technologies", total: 219 },
  { id: "event", label: "Historical Events", total: 154 },
];

export const codexEntries: readonly CodexEntry[] = [
  {
    id: "the-aether",
    title: "The Aether",
    category: "civilization",
    summary:
      "A civilization that built its memory into light. Their archive-cities span 2,000 systems — and every one of them went silent in a single generation, leaving beacons that still answer our signal.",
    addedCycle: "2296.11",
    readMinutes: 14,
    sourceCount: 38,
    featured: true,
    sections: [
      {
        title: "Cities built to remember",
        body: "The Aether raised their first archive-cities along the inner arms of Aetherion some 11,200 years ago. Every structure surveyed so far served one purpose: to store, copy and send what its builders knew.",
      },
      {
        title: "Memory as light",
        body: "They kept no written record that we have found. Knowledge was held as standing patterns of light inside the archive walls, and the beacons carried it from one world to the next. A city was never complete on its own.",
      },
      {
        title: "What is left",
        body: "The flooded archive of Aetherion Prime is the best preserved. Thirty-one structures lie below two kilometres of water, intact, and still answer the NX-0001 pulse with a 41-second echo.",
      },
    ],
  },
  {
    id: "archive-worlds",
    title: "Archive Worlds",
    category: "celestial-body",
    summary: "Planets the Aether chose to hold their memory, and what those worlds have in common.",
    addedCycle: "2296.10",
    featured: false,
    sections: [
      {
        title: "Chosen, not settled",
        body: "Archive worlds show few signs of ordinary life. No farmland, no ports, no graves. The Aether seem to have visited them to store knowledge and to read it, and lived elsewhere.",
      },
      {
        title: "Why water",
        body: "Aetherion Prime, the only archive world surveyed in detail, is covered by a single ocean. Deep water is dark, cold and steady, which suits a memory made of light. Whether the cities were flooded or built there is still disputed.",
      },
    ],
  },
  {
    id: "the-vey-relics",
    title: "The Vey Relics",
    category: "artifact",
    summary:
      "Two objects, two galaxies, one lattice. The only relics known to share an inscription.",
    addedCycle: "2296.09",
    featured: false,
    sections: [
      {
        title: "The obelisk",
        body: "The Monolith of Vey stands on Ilos, the moon of Aetherion Prime. Its inscriptions mirror the NX-0001 lattice line by line. It has been dormant for as long as we have watched it.",
      },
      {
        title: "The shard",
        body: "The Vey Shard was found beyond the signal source, in the galaxy we still call Unknown. It repeats the same lattice, but unlike the obelisk it is active: it carries the pulse itself.",
      },
      {
        title: "An open question",
        body: "Nothing explains how one hand could have marked both. The distance between them is greater than any known Aether route.",
      },
    ],
  },
  {
    id: "lensing-navigation",
    title: "Lensing Navigation",
    category: "technology",
    summary: "Using the Hollow Eye’s gravity as a natural telescope.",
    addedCycle: "2296.07",
    featured: false,
    sections: [
      {
        title: "A telescope no one built",
        body: "The Hollow Eye bends the light of three neighbouring systems around its horizon. From the right position that light comes to a focus, and shows places no instrument of ours could resolve.",
      },
      {
        title: "The price",
        body: "Probes near the horizon report clocks that run 0.4 seconds slow per cycle. Every position read through the lens has to be corrected for it, and the region stays closed to crews below clearance III.",
      },
    ],
  },
  {
    id: "the-veloris-collision",
    title: "The Veloris Collision",
    category: "event",
    summary: "The passage that left a shockwave ring 40,000 ly wide.",
    addedCycle: "2296.05",
    featured: false,
    sections: [
      {
        title: "Two galaxies, one passage",
        body: "Long before the first beacon was lit, a smaller galaxy fell through the disc of another. Hardly any stars met. Their gas did, and the shock travelled outwards as a ring.",
      },
      {
        title: "The wheel it left",
        body: "That ring is the Wheel of Oran, and it is still growing. The violet nurseries of Veloris are lit by stars born in its wake.",
      },
    ],
  },
  {
    id: "stellar-exhalation",
    title: "Stellar Exhalation",
    category: "phenomenon",
    summary: "How dying stars of Aetherion shed nested shells of light.",
    addedCycle: "2296.03",
    featured: false,
    sections: [
      {
        title: "A star breathes out",
        body: "A star of middling mass does not explode. Near its end it pulses, and each pulse pushes a layer of gas into space. The exposed core lights every layer from within.",
      },
      {
        title: "Reading the shells",
        body: "In the Halo of Sirel the shells are nested like glass. The gap between two of them measures the time between two breaths, so the whole death of the star can be read from the inside out.",
      },
    ],
  },
  {
    id: "beacon-network",
    title: "Beacon Network",
    category: "technology",
    summary: "The Aether relays that still answer the signal across the inner arms.",
    addedCycle: "2295.11",
    views: 19000,
    featured: false,
    sections: [
      {
        title: "Relays, not lighthouses",
        body: "A beacon does not mark a place. It listens, repeats what it hears and passes it on. Together the beacons formed one network that kept the archives of the inner arms identical.",
      },
      {
        title: "Still listening",
        body: "The network outlived its builders. When a beacon receives the NX-0001 pulse it answers, and the order of the answers traced the route that led to Lyra-Vane. The ruins on Ilos are the last stop we know.",
      },
    ],
  },
  {
    id: "the-quiet",
    title: "The Quiet",
    category: "event",
    summary: "Within one generation every Aether world fell silent. No ruins show conflict.",
    addedCycle: "2295.04",
    views: 27400,
    featured: false,
    sections: [
      {
        title: "One generation",
        body: "Around 9,840 years before the present count, the archives stop. The last records on every world were stored within a few decades of one another, whatever the distance between them.",
      },
      {
        title: "What did not happen",
        body: "There are no burn marks, no barricades and no signs of hunger or disease. The cities were left clean, powered and open.",
      },
      {
        title: "The leading theory",
        body: "Most archivists believe the Aether left on purpose. Where they went, and why the beacons were told to keep answering, is the question the Initiative was founded to settle.",
      },
    ],
  },
  {
    id: "nx-0001-signal",
    title: "The NX-0001 Signal",
    category: "event",
    summary: "A structured pulse on the hydrogen line, repeating every 41 seconds.",
    addedCycle: "2291.19",
    views: 48200,
    featured: false,
    sections: [
      {
        title: "Detection",
        body: "The Kepler-Vane Array logged the pulse in cycle 2291.04. It was too regular for a star and too rich for a pulsar: each repetition lasts 41 seconds and never drifts.",
      },
      {
        title: "Decoding",
        body: "By cycle 2291.19 a lattice of coordinates had been isolated in the phase of the signal. Read as a map, it describes a route along the inner arms of a galaxy no one had resolved yet.",
      },
      {
        title: "The route",
        body: "Two years later deep probes reached the end of that route and found four galaxies. The region took its name, NEXUS, from the number of the signal.",
      },
    ],
  },
];

/** Each edge is listed once, from the node closer to the signal. */
export const knowledgeGraph: KnowledgeGraph = {
  "nx-0001-signal": [
    "kepler-vane-array",
    "the-aether",
    "beacon-network",
    "aetherion",
    "the-vey-shard",
    "monolith-of-vey",
  ],
  "the-aether": [
    "aetherion",
    "aetherion-prime",
    "archive-worlds",
    "the-quiet",
    "beacon-network",
    "the-vey-shard",
  ],
  aetherion: ["aetherion-prime", "halo-of-sirel", "thalassa-4"],
  "aetherion-prime": ["ilos", "thalassa-4"],
  "archive-worlds": ["aetherion-prime"],
  "monolith-of-vey": ["ilos", "the-vey-shard"],
  "the-vey-relics": ["monolith-of-vey", "the-vey-shard"],
  umbra: ["the-hollow-eye", "cinder-reach"],
  "the-hollow-eye": ["lensing-navigation", "the-vey-shard"],
  veloris: ["seraph-9", "wheel-of-oran", "the-veloris-collision"],
  "the-veloris-collision": ["wheel-of-oran"],
  "stellar-exhalation": ["halo-of-sirel"],
};
