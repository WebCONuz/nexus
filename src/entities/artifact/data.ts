import type { Artifact } from "./model";

export const artifacts: readonly Artifact[] = [
  {
    kind: "artifact",
    id: "the-vey-shard",
    name: "The Vey Shard",
    galaxyId: "unknown",
    classification: "Interstellar relic",
    summary: "An elongated relic that still carries the NEXUS pulse.",
    status: "new-signal",
    discovery: { cycle: "2296.09" },
    coordinates: { sector: "??", ra: "signal-bearing" },
    carriesSignal: true,
    relatedIds: ["monolith-of-vey", "the-hollow-eye"],
  },
  {
    kind: "artifact",
    id: "monolith-of-vey",
    name: "Monolith of Vey",
    galaxyId: "aetherion",
    classification: "Dormant obelisk",
    summary: "An obelisk on Ilos whose inscriptions mirror the NX-0001 lattice.",
    status: "explored",
    discovery: { cycle: "2295.11" },
    coordinates: { sector: "AE-04", ra: "21h 14m" },
    carriesSignal: false,
    locationId: "ilos",
    relatedIds: ["ilos", "the-vey-shard"],
  },
];
