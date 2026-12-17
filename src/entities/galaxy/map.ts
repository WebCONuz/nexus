/** Place on a map, from the centre of the galaxy at 0, 0 to its edge at a distance of 1. */
export interface MapPoint {
  x: number;
  /** Down on the chart, towards the viewer in 3D. */
  y: number;
}

/**
 * The map of the Milky Way. Only the order is right: Sagittarius A* is in the centre, the Sun is
 * half way to the edge. On a true scale most of the others would lie on top of the Sun.
 */
const points: Readonly<Record<string, MapPoint>> = {
  "sagittarius-a": { x: 0, y: 0 },
  "quyosh-tizimi": { x: 0, y: 0.5 },
  "proksima-sentavr": { x: 0.27, y: 0.66 },
  pleyadalar: { x: -0.5, y: 0.6 },
  betelgeyze: { x: -0.78, y: 0.4 },
  "orion-tumanligi": { x: -0.36, y: 0.77 },
  "krab-tumanligi": { x: 0.66, y: 0.78 },
  "burgut-tumanligi": { x: 0.24, y: 0.26 },
  "omega-sentavr": { x: -0.5, y: 0.1 },
  "eta-karina": { x: 0.7, y: 0.42 },
  "katta-magellan-buluti": { x: 1.06, y: 0.64 },
  // Not among the places of the map, but the camera can fly to them.
  "trappist-1": { x: -0.24, y: 0.36 },
  "toi-700": { x: 0.42, y: 0.5 },
  "yaratilish-ustunlari": { x: 0.24, y: 0.26 },
  "janubiy-halqa": { x: 0.52, y: 0.3 },
  "wasp-19b": { x: 0.5, y: 0.6 },
  "hd-85512-b": { x: 0.14, y: 0.56 },
  "voyager-1": { x: -0.1, y: 0.54 },
  "jeyms-uebb": { x: -0.05, y: 0.46 },
  oumuamua: { x: -0.14, y: 0.46 },
};

export const getMapPoint = (id: string): MapPoint | undefined => points[id];
