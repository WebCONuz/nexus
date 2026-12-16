import type { Anomaly } from "./model";

export const anomalies: readonly Anomaly[] = [
  {
    kind: "anomaly",
    id: "the-hollow-eye",
    name: "The Hollow Eye",
    galaxyId: "umbra",
    classification: "Gravitational singularity",
    summary: "A silent horizon that bends three star systems around it.",
    description:
      "A silent horizon at the heart of Umbra. Light from three neighbouring systems bends around it, and returning probes report clocks running 0.4 s slow per cycle.",
    status: "restricted",
    coordinates: { sector: "UM-07", ra: "11h 02m", dec: "+03° 55′" },
    hazard: "IV",
    metrics: [
      { label: "Mass", value: "4.1×10⁶ M☉" },
      { label: "Horizon", value: "24.6 M km" },
      { label: "Spin", value: "0.92 a*" },
    ],
    relatedIds: ["cinder-reach", "umbra", "the-vey-shard"],
  },
  {
    kind: "anomaly",
    id: "wheel-of-oran",
    name: "Wheel of Oran",
    galaxyId: "veloris",
    classification: "Collision ring",
    summary: "A shockwave ring left by two galaxies passing through.",
    status: "partial",
    coordinates: { sector: "VL-30", ra: "05h 12m" },
    metrics: [{ label: "Ring width", value: "40,000 ly" }],
    relatedIds: ["veloris", "seraph-9"],
  },
  {
    kind: "anomaly",
    id: "halo-of-sirel",
    name: "Halo of Sirel",
    galaxyId: "aetherion",
    classification: "Planetary nebula",
    summary: "The exhaled shells of a dying star, nested like glass.",
    status: "explored",
    coordinates: { sector: "AE-21", ra: "09h 40m" },
    metrics: [],
    relatedIds: ["aetherion-prime", "aetherion"],
  },
];
