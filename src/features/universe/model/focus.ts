import { getObjectById, type CatalogObject } from "@/entities/catalog";
import { getGalaxy, type Galaxy } from "@/entities/galaxy";
import type { Moon } from "@/entities/moon";
import { getPlanetById, type Planet } from "@/entities/planet";
import { getStarSystemById, getWorlds, type StarSystem, type World } from "@/entities/star-system";
import { getSitePosition, type Point } from "./layout";

export const layers = ["galaxies", "systems", "anomalies", "artifacts"] as const;
/** What the map marks. One layer at a time. */
export type Layer = (typeof layers)[number];

/** What the camera looks at, resolved from the id in the URL. */
export type Focus =
  | { level: "region"; object: Galaxy }
  | { level: "system"; object: StarSystem; system: StarSystem }
  | { level: "world"; object: Planet | Moon; system: StarSystem; world: World }
  | { level: "site"; object: Exclude<CatalogObject, Galaxy | StarSystem>; position: Point };

const home: Focus = { level: "region", object: getGalaxy("aetherion") };

/** Unknown ids lead to the overview. */
export function resolveFocus(id: string | null): Focus {
  const object = id ? getObjectById(id) : undefined;
  if (!object) return home;
  switch (object.kind) {
    case "galaxy":
      return { level: "region", object };
    case "star-system":
      return { level: "system", object, system: object };
    case "planet":
    case "moon": {
      const planetId = object.kind === "moon" ? object.planetId : object.id;
      const system = object.systemId ? getStarSystemById(object.systemId) : undefined;
      const world = system && getWorlds(system).find((entry) => entry.planetId === planetId);
      if (system && world) return { level: "world", object, system, world };
      break;
    }
  }
  const position = getSitePosition(object.id);
  return position ? { level: "site", object, position } : home;
}

export const isHome = (focus: Focus) => focus.object.id === home.object.id;

/** One level up. `null` is the overview. */
export function getParent(focus: Focus): { id: string | null; label: string } {
  if (focus.level === "world") {
    const planet = focus.object.kind === "moon" ? getPlanetById(focus.object.planetId) : undefined;
    const parent = planet ?? focus.system;
    return { id: parent.id, label: parent.name };
  }
  return { id: null, label: home.object.name };
}

/** The layer that contains the focused object. Aetherion opens on its systems. */
export function getLayer(focus: Focus): Layer {
  switch (focus.object.kind) {
    case "galaxy":
      return isHome(focus) ? "systems" : "galaxies";
    case "anomaly":
      return "anomalies";
    case "artifact":
      return "artifacts";
    default:
      return "systems";
  }
}
