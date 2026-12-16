import { Color } from "three";

/** Reads a design token such as "--nx-aetherion" as a three.js colour. Client-only. */
export function getTokenColour(token: `--${string}`): Color {
  const value = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  if (!value) throw new Error(`Unknown colour token ${token}`);
  return new Color(value);
}
