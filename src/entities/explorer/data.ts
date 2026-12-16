import type { HistoryEvent } from "@/entities/core";
import type { Explorer } from "./model";

export const explorer: Explorer = {
  id: "NX-EXP-04172",
  name: "Explorer Vann",
  rank: { numeral: "III", title: "Star Walker", nextTitle: "Deep Explorer" },
  xp: { current: 6720, target: 10000 },
  joinedCycle: "2296.01",
  stats: {
    discoveries: 128,
    visitedGalaxies: 3,
    exploredPlanets: 64,
    // The design shows 9, but Artifact Hunter (collect 10) is unlocked.
    collectedArtifacts: 10,
    completedMissions: 41,
    explorationHours: 214,
  },
  achievementTotal: 24,
  achievements: [
    {
      id: "first-contact",
      name: "First Contact",
      requirement: "Visit your first galaxy",
      unlocked: true,
    },
    {
      id: "star-walker",
      name: "Star Walker",
      requirement: "Chart 50 star systems",
      unlocked: true,
    },
    {
      id: "artifact-hunter",
      name: "Artifact Hunter",
      requirement: "Collect 10 artifacts",
      unlocked: true,
    },
    { id: "signal-reader", name: "Signal Reader", unlocked: true },
    {
      id: "deep-explorer",
      name: "Deep Explorer",
      requirement: "Enter a restricted zone",
      unlocked: false,
      progress: 42,
    },
    { id: "archivist", name: "Archivist", unlocked: false },
    { id: "void-walker", name: "Void Walker", unlocked: false },
    { id: "cartographer", name: "Cartographer", unlocked: false },
  ],
  missionLog: [
    {
      id: "vey-shard-fragment",
      title: "Artifact collected — Vey Shard fragment",
      detail: "Unknown · Artifact",
      cycle: "2296.10",
      kind: "artifact",
    },
    {
      id: "hollowmere-anomaly",
      title: "Anomaly detected near Hollowmere",
      detail: "Aetherion · Uncharted",
      cycle: "2296.08",
      kind: "anomaly",
    },
    {
      id: "seraph-9-discovered",
      title: "New planet discovered — Seraph-9",
      detail: "Veloris · Kaelith Nebula",
      cycle: "2296.04",
      kind: "planet",
    },
    {
      id: "first-galaxy",
      title: "First galaxy visited — Aetherion",
      detail: "Achievement unlocked: First Contact",
      cycle: "2296.01",
      kind: "galaxy",
    },
  ],
};

export const signalTimeline: readonly HistoryEvent[] = [
  {
    cycle: "2291.04",
    title: "Detection",
    description: "A repeating pulse is logged on the hydrogen line.",
  },
  {
    cycle: "2291.19",
    title: "Decoding",
    description: "A coordinate lattice is isolated in the signal’s phase.",
  },
  {
    cycle: "2293.02",
    title: "First light",
    description: "Deep probes resolve four galaxies. The region is named NEXUS.",
  },
  {
    cycle: "2296.11",
    title: "The Initiative",
    description: "The Explorer programme opens. You are its newest member.",
  },
];
