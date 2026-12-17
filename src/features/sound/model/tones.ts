import { getObjectById } from "@/entities/catalog";
import type { GalaxyId } from "@/entities/core";

/** Root of the drone in hertz. The less is known about a galaxy, the lower it sounds. */
const galaxyTones: Record<GalaxyId, number> = {
  "somon-yoli": 65.41,
  andromeda: 58.27,
  "messier-87": 43.65,
  "uzoq-koinot": 38.89,
};
export const HOME_TONE = 55;

/** The drone for a page: that of the galaxy whose object is open or in focus. */
export function getTone(pathname: string, params: URLSearchParams): number {
  const id = params.get("focus") ?? params.get("object") ?? pathname.split("/")[2];
  const object = id ? getObjectById(id) : undefined;
  return object?.galaxyId ? galaxyTones[object.galaxyId] : HOME_TONE;
}
