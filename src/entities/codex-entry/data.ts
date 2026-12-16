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
    readMinutes: 14,
    sourceCount: 38,
    featured: true,
  },
  {
    id: "the-quiet",
    title: "The Quiet",
    category: "event",
    summary: "Within one generation every Aether world fell silent. No ruins show conflict.",
    views: 27400,
    featured: false,
  },
  {
    id: "nx-0001-signal",
    title: "The NX-0001 Signal",
    category: "event",
    summary: "A structured pulse on the hydrogen line, repeating every 41 seconds.",
    views: 48200,
    featured: false,
  },
  {
    id: "beacon-network",
    title: "Beacon Network",
    category: "technology",
    summary: "The Aether relays that still answer the signal across the inner arms.",
    views: 19000,
    featured: false,
  },
  {
    id: "stellar-exhalation",
    title: "Stellar Exhalation",
    category: "phenomenon",
    summary: "How dying stars of Aetherion shed nested shells of light.",
    featured: false,
  },
  {
    id: "the-veloris-collision",
    title: "The Veloris Collision",
    category: "event",
    summary: "The passage that left a shockwave ring 40,000 ly wide.",
    featured: false,
  },
  {
    id: "lensing-navigation",
    title: "Lensing Navigation",
    category: "technology",
    summary: "Using the Hollow Eye’s gravity as a natural telescope.",
    featured: false,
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
  "the-aether": ["aetherion", "aetherion-prime", "the-quiet", "beacon-network", "the-vey-shard"],
  aetherion: ["aetherion-prime", "halo-of-sirel", "thalassa-4"],
  "aetherion-prime": ["ilos", "thalassa-4"],
  "monolith-of-vey": ["ilos", "the-vey-shard"],
  umbra: ["the-hollow-eye", "cinder-reach"],
  "the-hollow-eye": ["lensing-navigation", "the-vey-shard"],
  veloris: ["seraph-9", "wheel-of-oran", "the-veloris-collision"],
  "the-veloris-collision": ["wheel-of-oran"],
  "stellar-exhalation": ["halo-of-sirel"],
};
