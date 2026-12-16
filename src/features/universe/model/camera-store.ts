import { create } from "zustand";

export interface CameraPose {
  x: number;
  z: number;
  azimuth: number;
  distance: number;
  /** Height of the canvas in px. */
  height: number;
}

/**
 * The live camera, written by the scene on every frame it moves. Subscribe and write to the DOM
 * instead of reading it through React state.
 */
export const useCameraStore = create<{ pose: CameraPose | null }>()(() => ({ pose: null }));

const EPSILON = 0.002;

export function publishCamera(pose: CameraPose): void {
  const previous = useCameraStore.getState().pose;
  const still =
    previous &&
    (Object.keys(pose) as (keyof CameraPose)[]).every(
      (key) => Math.abs(pose[key] - previous[key]) < EPSILON,
    );
  if (!still) useCameraStore.setState({ pose });
}
