import type { Galaxy } from "@/entities/galaxy";

export type MapGalaxyId = Galaxy["galaxyId"];
type Point = readonly [x: number, y: number, z: number];

export interface MapGalaxy {
  /** Position on the galactic plane. Aetherion is the origin. */
  position: Point;
  radius: number;
  /** The same arrangement for the still image, in percent of the map. */
  still: { left: number; top: number; width: number; height: number };
}

export const mapGalaxies: Record<MapGalaxyId, MapGalaxy> = {
  aetherion: {
    position: [0, 0, 0],
    radius: 5,
    still: { left: 50, top: 50, width: 44, height: 46 },
  },
  veloris: {
    position: [-8.4, 0, -3],
    radius: 3.3,
    still: { left: 20, top: 37, width: 29, height: 33 },
  },
  umbra: {
    position: [6.6, 0, 4.2],
    radius: 2.8,
    still: { left: 80, top: 67, width: 30, height: 36 },
  },
  unknown: {
    position: [6.6, 0, -7.4],
    radius: 2.2,
    still: { left: 73, top: 24, width: 17, height: 18 },
  },
};

/** The routes NX-0001 took, all through Aetherion. `confirmed` routes are drawn solid. */
export const signalRoutes: readonly { from: MapGalaxyId; to: MapGalaxyId; confirmed: boolean }[] = [
  { from: "veloris", to: "aetherion", confirmed: true },
  { from: "aetherion", to: "umbra", confirmed: true },
  { from: "unknown", to: "aetherion", confirmed: false },
];

export const ZOOM_RANGE = { min: -2, max: 3 } as const;

/** What the camera looks at. A new object, even an equal one, makes the camera fly there. */
export interface MapView {
  /** `null` shows the whole map. */
  focus: MapGalaxyId | null;
  /** Steps in (positive) or out (negative). */
  zoom: number;
  /** Also turn the camera back to its first angle. */
  resetAngle?: boolean;
}

export const overview: MapView = { focus: null, zoom: 0 };

export const zoomBy = (view: MapView, step: number): MapView => ({
  focus: view.focus,
  zoom: Math.min(ZOOM_RANGE.max, Math.max(ZOOM_RANGE.min, view.zoom + step)),
});

/** Aspect ratio the overview was composed for. Narrower maps move the camera back to fit. */
const DESIGN_ASPECT = 2;
const OVERVIEW_DISTANCE = 19.5;
/** Slightly in front of Aetherion, which leaves room for the labels below. */
export const OVERVIEW_TARGET: Point = [0, 0, 1];

export function cameraDistance({ focus, zoom }: MapView, aspect: number): number {
  const base = focus ? Math.max(6.5, mapGalaxies[focus].radius * 3) : OVERVIEW_DISTANCE;
  return base * Math.max(1, DESIGN_ASPECT / aspect) * 0.8 ** zoom;
}

/** The turn from one angle to an equivalent of another that is at most half a circle. */
export function nearestAngle(from: number, to: number): number {
  const full = Math.PI * 2;
  return from + ((((to - from + Math.PI) % full) + full) % full) - Math.PI;
}
