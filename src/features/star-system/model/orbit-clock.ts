/** Model seconds per real second. Orbits take minutes here, not the hours of the explorer. */
const PACE = 6;
/** While a world is inspected it almost stands still, so its lit side stays in view. */
const INSPECTION_PACE = 0.6;

export interface OrbitClock {
  advance: (delta: number, pace: number) => void;
  now: () => number;
}

/** Model time in seconds. Lives outside React, because it changes on every frame. */
export function createOrbitClock(): OrbitClock {
  let seconds = 0;
  return {
    advance: (delta, pace) => {
      // A scene that was paused reports one very long frame.
      seconds += Math.min(delta, 0.1) * pace;
    },
    now: () => seconds,
  };
}

export function getPace(animated: boolean, inspecting: boolean): number {
  if (!animated) return 0;
  return inspecting ? INSPECTION_PACE : PACE;
}
