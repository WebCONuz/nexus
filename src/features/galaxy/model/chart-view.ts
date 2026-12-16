import { CHART, type ChartPoint } from "./chart";

/** The place in the middle of the window, and the magnification. At 1 the chart covers the window. */
export interface ChartView extends ChartPoint {
  zoom: number;
}

export interface ChartWindow {
  width: number;
  height: number;
}

export const ZOOM = { min: 1, max: 4, step: 1.5 } as const;
export const homeView: ChartView = { x: CHART.width / 2, y: CHART.height / 2, zoom: 1 };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** The middle of the window stays on the chart, so it can never be lost. */
function settle({ x, y, zoom }: ChartView): ChartView {
  return {
    x: clamp(x, CHART.width * 0.1, CHART.width * 0.9),
    y: clamp(y, CHART.height * 0.1, CHART.height * 0.9),
    zoom: clamp(zoom, ZOOM.min, ZOOM.max),
  };
}

/** Pixels per chart unit. The stylesheet of GalaxyChart computes the same with container units. */
export const getUnit = ({ width, height }: ChartWindow, zoom: number) =>
  Math.max(width / CHART.width, height / CHART.height) * zoom;

/** Moves the chart by pixels, as if it were held by the pointer. */
export function panBy(view: ChartView, dx: number, dy: number, window: ChartWindow): ChartView {
  const unit = getUnit(window, view.zoom);
  return settle({ ...view, x: view.x - dx / unit, y: view.y - dy / unit });
}

/** Chart position of a pixel in the window. */
export function toChart(view: ChartView, pixel: ChartPoint, window: ChartWindow): ChartPoint {
  const unit = getUnit(window, view.zoom);
  return {
    x: view.x + (pixel.x - window.width / 2) / unit,
    y: view.y + (pixel.y - window.height / 2) / unit,
  };
}

/** Magnifies around a pixel: what lies under it stays there. */
export function zoomAround(
  view: ChartView,
  factor: number,
  pixel: ChartPoint,
  window: ChartWindow,
): ChartView {
  const zoom = clamp(view.zoom * factor, ZOOM.min, ZOOM.max);
  const fixed = toChart(view, pixel, window);
  const unit = getUnit(window, zoom);
  return settle({
    x: fixed.x - (pixel.x - window.width / 2) / unit,
    y: fixed.y - (pixel.y - window.height / 2) / unit,
    zoom,
  });
}

/** Magnifies around the middle. */
export const zoomBy = (view: ChartView, factor: number): ChartView =>
  settle({ ...view, zoom: view.zoom * factor });

export const centreOn = (view: ChartView, { x, y }: ChartPoint): ChartView =>
  settle({ x, y, zoom: view.zoom });
