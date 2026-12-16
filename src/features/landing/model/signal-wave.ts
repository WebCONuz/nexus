/** The two drawings of NX-0001, as pure functions. Amplitude is in the range −1 to 1. */
export type Wave = (position: number) => number;

const gaussianAt = (value: number, centre: number, width: number) =>
  Math.exp(-(((value - centre) / width) ** 2));

/** The whole pulse, position 0–1: silence, a burst of carrier, silence again. */
export const pulse: Wave = (position) => {
  const envelope = gaussianAt(position, 0.57, 0.17);
  const carrier = Math.sin(position * Math.PI * 2 * 29) * 0.94;
  const noise = Math.sin(position * 211) * 0.04 + Math.sin(position * 97) * 0.02;
  return envelope * carrier + noise * (0.3 + 0.7 * envelope);
};

/** The live receiver trace at a moment in seconds. The window covers position 0–1. */
export const liveSignal =
  (seconds: number): Wave =>
  (position) => {
    const t = position * 18 + seconds * 2.4;
    const beat = 0.45 + 0.55 * Math.sin(t * 0.52) ** 4;
    return beat * (Math.sin(t * 4.1) * 0.72 + Math.sin(t * 6.7 + 0.6) * 0.28);
  };

export interface TraceBox {
  width: number;
  height: number;
  /** Keeps the stroke inside the box. */
  inset?: number;
}

/** Vertical position of the wave in a box. */
export function waveY(amplitude: number, { height, inset = 0 }: Omit<TraceBox, "width">): number {
  const middle = height / 2;
  return middle - amplitude * (middle - inset);
}

/** Samples a wave into SVG path data. */
export function tracePath(wave: Wave, box: TraceBox, samples: number): string {
  let path = "";
  for (let index = 0; index <= samples; index += 1) {
    const position = index / samples;
    const x = (position * box.width).toFixed(1);
    path += `${index === 0 ? "M" : "L"}${x} ${waveY(wave(position), box).toFixed(1)}`;
  }
  return path;
}
