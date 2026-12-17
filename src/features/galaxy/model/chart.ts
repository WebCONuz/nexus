import { getObjectById, type CatalogObject } from "@/entities/catalog";
import { getMapPoint, type Galaxy, type GalaxyPlace } from "@/entities/galaxy";

/** The flat chart of a galaxy, in the units of the design: 1200 × 640 with the core in the middle. */
export const CHART = { width: 1200, height: 640 } as const;
/** From the core to the edge of the galaxy. */
export const CHART_RADIUS = 340;

export interface ChartPoint {
  x: number;
  y: number;
}

export interface ChartNode extends ChartPoint {
  place: GalaxyPlace;
  /** Missing when the place is only named on the map. */
  object: CatalogObject | undefined;
}

/** The places of a galaxy on its chart. Only the Milky Way has any. */
export const getChartNodes = ({ places }: Galaxy): ChartNode[] =>
  places.map((place) => {
    const point = getMapPoint(place.id);
    if (!point) throw new Error(`No place on the chart for "${place.id}"`);
    return {
      place,
      object: getObjectById(place.id),
      x: CHART.width / 2 + point.x * CHART_RADIUS,
      y: CHART.height / 2 + point.y * CHART_RADIUS,
    };
  });
