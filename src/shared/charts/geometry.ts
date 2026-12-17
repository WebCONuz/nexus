/** Chart geometry as pure functions. Plots use a 100 × 100 box and stretch to their container. */

export interface Point {
  x: number;
  y: number;
}
export interface Domain {
  min: number;
  max: number;
}

/** Position of a value in its domain, 0–100. */
export const toPercent = (value: number, { min, max }: Domain) =>
  ((value - min) / (max - min)) * 100;

/** Evenly spaced points, first to last sample across the full width. */
export function plotPoints(values: readonly number[], domain: Domain): Point[] {
  return values.map((value, index) => ({
    x: (index / (values.length - 1)) * 100,
    y: 100 - toPercent(value, domain),
  }));
}

/** Values at multiples of `step`, from the first inside the domain to the last. */
export function ticks({ min, max }: Domain, step: number): number[] {
  const first = Math.ceil(min / step);
  const count = Math.floor(max / step) - first + 1;
  return Array.from({ length: count }, (_, index) => (first + index) * step);
}

const round = (value: number) => Math.round(value * 100) / 100;

/**
 * Smooth path through every point that never overshoots a sample (Fritsch–Carlson). An
 * overshoot would draw a reading that nobody took.
 */
export function smoothPath(points: readonly Point[]): string {
  const [first] = points;
  if (!first) return "";
  const slopes = points.slice(1).map((point, index) => {
    const previous = points[index] as Point;
    return (point.y - previous.y) / (point.x - previous.x);
  });
  const tangents = points.map((_, index) => {
    const before = slopes[index - 1];
    const after = slopes[index];
    if (before === undefined || after === undefined) return before ?? after ?? 0;
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });

  let path = `M${round(first.x)} ${round(first.y)}`;
  for (let index = 1; index < points.length; index += 1) {
    const from = points[index - 1] as Point;
    const to = points[index] as Point;
    const third = (to.x - from.x) / 3;
    const controls = [
      from.x + third,
      from.y + third * (tangents[index - 1] ?? 0),
      to.x - third,
      to.y - third * (tangents[index] ?? 0),
      to.x,
      to.y,
    ];
    path += `C${controls.map(round).join(" ")}`;
  }
  return path;
}

export interface Arc {
  start: number;
  length: number;
}

/**
 * Splits a ring of circumference 100 into arcs, with a gap after each one. A share too small to be
 * seen still gets an arc of `minimum`, which the others give up in proportion to their size.
 */
export function ringArcs(values: readonly number[], gap: number, minimum = 0): Arc[] {
  const total = values.reduce((sum, value) => sum + value, 0);
  const floor = minimum + gap;
  const shares = values.map((value) => (value / total) * 100);
  const tiny = shares.filter((share) => share < floor);
  const rest = 100 - tiny.reduce((sum, share) => sum + share, 0);
  const scale = (100 - tiny.length * floor) / rest;
  let start = 0;
  return shares.map((share) => {
    const size = share < floor ? floor : share * scale;
    const arc = { start, length: Math.max(size - gap, 0) };
    start += size;
    return arc;
  });
}

export interface Tile {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Treemap tiles in percent of the box. Each value takes a strip off the longer side of what is
 * left, so values should arrive largest first. `aspect` is the width of the box over its height.
 */
export function treemapTiles(values: readonly number[], aspect: number): Tile[] {
  let rest = values.reduce((sum, value) => sum + value, 0);
  const free = { x: 0, y: 0, width: 100, height: 100 };
  return values.map((value) => {
    const share = rest > 0 ? value / rest : 0;
    rest -= value;
    const tile = { ...free };
    if (free.width * aspect >= free.height) {
      tile.width = free.width * share;
      free.x += tile.width;
      free.width -= tile.width;
    } else {
      tile.height = free.height * share;
      free.y += tile.height;
      free.height -= tile.height;
    }
    return tile;
  });
}
