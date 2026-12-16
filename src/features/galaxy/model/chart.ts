import { getObjectById, type CatalogObject } from "@/entities/catalog";
import { statusLabels, type GalaxyId } from "@/entities/core";
import { formatCoordinates } from "@/shared/lib/format";

/** The flat chart of a galaxy, in the units of the design: 1200 × 640 with the core in the middle. */
export const CHART = { width: 1200, height: 640 } as const;

export interface ChartPoint {
  x: number;
  y: number;
}

/** Turns a place on the chart into right ascension and declination. */
interface SkyFrame extends ChartPoint {
  /** Hours and degrees at x, y. */
  ra: number;
  dec: number;
  /** Change per chart unit. North is up. */
  hours: number;
  degrees: number;
}

interface GalaxyChart {
  places: Readonly<Record<string, ChartPoint>>;
  routes: readonly { from: string; to: string; signal?: boolean }[];
  /** Missing where no coordinates have been resolved. */
  sky?: SkyFrame;
}

const charts: Readonly<Record<GalaxyId, GalaxyChart>> = {
  aetherion: {
    places: {
      "lyra-vane": { x: 700, y: 250 },
      "kepler-vane-array": { x: 600, y: 320 },
      tessaly: { x: 470, y: 230 },
      orrin: { x: 760, y: 390 },
      hollowmere: { x: 870, y: 300 },
      saffra: { x: 380, y: 420 },
      "ardent-reach": { x: 560, y: 470 },
      mirelle: { x: 820, y: 480 },
      vessa: { x: 300, y: 300 },
      corvane: { x: 960, y: 410 },
      "ithil-gate": { x: 450, y: 140 },
    },
    routes: [
      { from: "kepler-vane-array", to: "lyra-vane", signal: true },
      { from: "lyra-vane", to: "hollowmere" },
      { from: "kepler-vane-array", to: "tessaly" },
      { from: "tessaly", to: "vessa" },
      { from: "kepler-vane-array", to: "orrin" },
      { from: "orrin", to: "mirelle" },
      { from: "orrin", to: "corvane" },
      { from: "kepler-vane-array", to: "ardent-reach" },
      { from: "ardent-reach", to: "saffra" },
      { from: "ithil-gate", to: "lyra-vane" },
    ],
    sky: { x: 700, y: 250, ra: 21.2356, dec: 34.2142, hours: 0.00852, degrees: -0.1016 },
  },
  // No system data has been released for the others, so their charts show the known sites.
  veloris: {
    places: { "seraph-9": { x: 470, y: 390 }, "wheel-of-oran": { x: 700, y: 250 } },
    routes: [{ from: "seraph-9", to: "wheel-of-oran" }],
    sky: { x: 470, y: 390, ra: 4.6333, dec: -18.4, hours: 0.002464, degrees: -0.1016 },
  },
  umbra: {
    places: { "the-hollow-eye": { x: 600, y: 320 }, "cinder-reach": { x: 440, y: 420 } },
    routes: [{ from: "the-hollow-eye", to: "cinder-reach" }],
    sky: { x: 600, y: 320, ra: 11.0333, dec: 3.9167, hours: 0.001875, degrees: -0.06 },
  },
  unknown: { places: { "the-vey-shard": { x: 640, y: 290 } }, routes: [] },
};

export interface ChartNode extends ChartPoint {
  object: CatalogObject;
}

export function getChartNodes(galaxyId: GalaxyId): ChartNode[] {
  return Object.entries(charts[galaxyId].places).map(([id, place]) => {
    const object = getObjectById(id);
    if (!object) throw new Error(`The chart of "${galaxyId}" names an unknown object "${id}"`);
    return { object, ...place };
  });
}

export interface ChartRoute {
  id: string;
  from: ChartPoint;
  to: ChartPoint;
  /** Travelled by NX-0001. */
  signal: boolean;
}

export function getChartRoutes(galaxyId: GalaxyId): ChartRoute[] {
  const { places, routes } = charts[galaxyId];
  return routes.map(({ from, to, signal = false }) => {
    const [start, end] = [places[from], places[to]];
    if (!start || !end) throw new Error(`Route ${from}–${to} leaves the chart`);
    return { id: `${from}-${to}`, from: start, to: end, signal };
  });
}

const pad = (value: number) => String(value).padStart(2, "0");

/** Seconds are dropped, not rounded, as in the records. The margin absorbs float errors. */
function splitMinutes(value: number): [whole: string, minutes: string] {
  const minutes = Math.floor(Math.abs(value) * 60 + 0.01);
  return [pad(Math.floor(minutes / 60)), pad(minutes % 60)];
}

/** "AE-13 · 22h 41m · +29° 08′". The sector is the one of the nearest object. */
export function describePlace(galaxyId: GalaxyId, point: ChartPoint): string {
  const { sky } = charts[galaxyId];
  if (!sky) return "?? · Unresolved";
  const distance = (node: ChartPoint) => Math.hypot(node.x - point.x, node.y - point.y);
  const [nearest] = getChartNodes(galaxyId)
    .flatMap((node) =>
      node.object.coordinates
        ? [{ sector: node.object.coordinates.sector, distance: distance(node) }]
        : [],
    )
    .sort((a, b) => a.distance - b.distance);

  const ra = sky.ra + (point.x - sky.x) * sky.hours;
  const dec = sky.dec + (point.y - sky.y) * sky.degrees;
  const [hours, minutes] = splitMinutes((ra + 24) % 24);
  const [degrees, arcMinutes] = splitMinutes(dec);
  return formatCoordinates({
    sector: nearest?.sector ?? "??",
    ra: `${hours}h ${minutes}m`,
    dec: `${dec < 0 ? "−" : "+"}${degrees}° ${arcMinutes}′`,
  });
}

/** "G2V · AE-04 · 7 planets" */
export function describeObject(object: CatalogObject): string {
  const planets = object.kind === "star-system" ? object.planetCount : undefined;
  return [
    object.kind === "star-system" && object.starClass ? object.starClass : object.classification,
    object.coordinates?.sector,
    planets !== undefined && `${planets} planets`,
  ]
    .filter(Boolean)
    .join(" · ");
}

/** "Uncharted · 3 planets" */
export function describeStatus(object: CatalogObject): string {
  const planets = object.kind === "star-system" ? object.planetCount : undefined;
  return [
    statusLabels[object.status],
    planets !== undefined ? `${planets} planets` : object.coordinates?.sector,
  ]
    .filter(Boolean)
    .join(" · ");
}
