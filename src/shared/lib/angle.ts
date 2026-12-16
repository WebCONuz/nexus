export const degrees = (value: number) => (value * Math.PI) / 180;

/** The turn from one angle to an equivalent of another that is at most half a circle. */
export function nearestAngle(from: number, to: number): number {
  const full = Math.PI * 2;
  return from + ((((to - from + Math.PI) % full) + full) % full) - Math.PI;
}
