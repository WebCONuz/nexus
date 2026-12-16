/** Half a turn for a drag across the whole planet. */
const RADIANS_PER_WIDTH = Math.PI;
const MAX_PITCH = 0.7;
/** How fast a released planet comes to rest. Higher is faster. */
const FRICTION = 2.5;
/** Milliseconds without movement after which letting go no longer spins the planet. */
const STILL_AFTER = 80;

interface PointerSample {
  clientX: number;
  clientY: number;
  /** Milliseconds. */
  timeStamp: number;
}

export interface Turn {
  grab: (pointer: PointerSample) => void;
  /** `width` is the size of the planet's box in pixels. */
  drag: (pointer: PointerSample, width: number) => void;
  release: (pointer: PointerSample) => void;
  /** Advances by `delta` seconds and returns the turn in radians. */
  step: (delta: number) => { yaw: number; pitch: number };
}

/** Turn added by dragging. Lives outside React, because it changes on every frame. */
export function createTurn(): Turn {
  let yaw = 0;
  let pitch = 0;
  let speed = 0;
  let held: PointerSample | undefined;

  return {
    grab: (pointer) => {
      held = pointer;
      speed = 0;
    },
    drag: (pointer, width) => {
      if (!held) return;
      const scale = RADIANS_PER_WIDTH / width;
      const change = (pointer.clientX - held.clientX) * scale;
      const seconds = Math.max((pointer.timeStamp - held.timeStamp) / 1000, 0.008);
      yaw += change;
      pitch += (pointer.clientY - held.clientY) * scale;
      pitch = Math.min(MAX_PITCH, Math.max(-MAX_PITCH, pitch));
      speed = change / seconds;
      held = pointer;
    },
    release: (pointer) => {
      if (held && pointer.timeStamp - held.timeStamp > STILL_AFTER) speed = 0;
      held = undefined;
    },
    step: (delta) => {
      if (!held) {
        yaw += speed * delta;
        speed *= Math.exp(-FRICTION * delta);
      }
      return { yaw, pitch };
    },
  };
}
