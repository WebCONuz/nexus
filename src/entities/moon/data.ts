import type { Moon } from "./model";

export const moons: readonly Moon[] = [
  {
    kind: "moon",
    id: "ilos",
    name: "Ilos",
    galaxyId: "aetherion",
    systemId: "lyra-vane",
    planetId: "aetherion-prime",
    classification: "Tidally locked moon",
    summary: "Beacon ruins stand on the far side of Aetherion Prime’s moon.",
    status: "explored",
    discovery: { cycle: "2294.11" },
    coordinates: { sector: "AE-04", ra: "21h 14m" },
  },
];
