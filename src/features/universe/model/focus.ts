import { getObjectById, type CatalogObject } from "@/entities/catalog";
import { getGalaxy, type Galaxy } from "@/entities/galaxy";
import { getPlanetById } from "@/entities/planet";
import { getStarSystemById, getWorlds, type StarSystem, type World } from "@/entities/star-system";
import { getSitePosition, HOME_GALAXY, type Point } from "./layout";

export const layers = ["galaxies", "places", "systems"] as const;
/** What the map marks. One layer at a time. */
export type Layer = (typeof layers)[number];

/** What the camera looks at, resolved from the id in the URL. */
export type Focus =
  | { level: "region"; object: Galaxy }
  | { level: "system"; object: StarSystem; system: StarSystem }
  | { level: "world"; object: CatalogObject; system: StarSystem; world: World }
  | { level: "site"; object: Exclude<CatalogObject, Galaxy | StarSystem>; position: Point };

const home: Focus = { level: "region", object: getGalaxy(HOME_GALAXY) };

/** Unknown ids lead to the overview. */
export function resolveFocus(id: string | null): Focus {
  const object = id ? getObjectById(id) : undefined;
  if (!object) return home;
  if (object.kind === "galaxy") return { level: "region", object };
  if (object.kind === "star-system") return { level: "system", object, system: object };

  const planet = getPlanetById(getPlanetId(object) ?? "");
  const system = planet && getStarSystemById(planet.systemId);
  const world = system && getWorlds(system).find(({ planetId }) => planetId === planet.id);
  if (system && world) return { level: "world", object, system, world };
  const position = getSitePosition(object.id);
  return position ? { level: "site", object, position } : home;
}

/** The planet to follow: the object itself, or the one that a moon orbits. */
function getPlanetId(object: CatalogObject): string | undefined {
  if (object.kind === "planet") return object.id;
  return object.kind === "moon" ? object.planetId : undefined;
}

export const isHome = (focus: Focus) => focus.object.id === home.object.id;

/** One level up. `null` is the overview. */
export function getParent(focus: Focus): { id: string | null; label: string } {
  if (focus.level === "world") {
    const planet =
      focus.object.kind === "moon" ? getPlanetById(focus.world.planetId ?? "") : undefined;
    const parent = planet ?? focus.system;
    return { id: parent.id, label: parent.name };
  }
  return { id: null, label: home.object.name };
}

/** The layer that contains the focused object. The Milky Way opens on its own map. */
export function getLayer(focus: Focus): Layer {
  if (focus.object.kind === "galaxy") return isHome(focus) ? "places" : "galaxies";
  return focus.level === "site" ? "places" : "systems";
}
