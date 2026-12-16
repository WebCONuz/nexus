import type { ExplorationStatus, ObjectKind } from "./model";

export const statusLabels: Record<ExplorationStatus, string> = {
  explored: "Explored",
  partial: "Partially explored",
  restricted: "Restricted",
  uncharted: "Uncharted",
  "new-signal": "New signal",
};

export const kindLabels: Record<ObjectKind, { one: string; many: string }> = {
  galaxy: { one: "Galaxy", many: "Galaxies" },
  "star-system": { one: "Star system", many: "Star Systems" },
  planet: { one: "Planet", many: "Planets" },
  moon: { one: "Moon", many: "Moons" },
  anomaly: { one: "Anomaly", many: "Anomalies" },
  artifact: { one: "Artifact", many: "Artifacts" },
};
