export type SnapPoint = "peek" | "half" | "full";

/** Sheet height in dvh. */
export const snapHeights: Record<SnapPoint, number> = { peek: 24, half: 52, full: 92 };

const order: readonly SnapPoint[] = ["peek", "half", "full"];
const FLICK_VELOCITY = 500;

interface DragResult {
  from: SnapPoint;
  /** Drag distance in px. Positive is down. */
  offset: number;
  /** px per second. Positive is down. */
  velocity: number;
  viewportHeight: number;
}

/** A flick moves one step. A slow drag settles on the nearest snap point, or closes the sheet. */
export function getSnapTarget({
  from,
  offset,
  velocity,
  viewportHeight,
}: DragResult): SnapPoint | "closed" {
  const index = order.indexOf(from);
  if (velocity > FLICK_VELOCITY) return order[index - 1] ?? "closed";
  if (velocity < -FLICK_VELOCITY) return order[index + 1] ?? "full";

  const height = snapHeights[from] - (offset / viewportHeight) * 100;
  if (height < snapHeights.peek / 2) return "closed";
  return order.reduce((best, candidate) =>
    Math.abs(snapHeights[candidate] - height) < Math.abs(snapHeights[best] - height)
      ? candidate
      : best,
  );
}
