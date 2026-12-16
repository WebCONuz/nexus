import { shiftCycle } from "@/entities/core";
import type { GasShare, PlanetAnalysis } from "@/entities/planet";
import type { Bar, Share } from "@/shared/charts";

/** A gas keeps its colour in every chart. Neighbours stay apart for colour-blind readers too. */
const gasColours: Record<string, string> = {
  "N₂": "var(--accent-signal)",
  "O₂": "var(--accent-primary)",
  "H₂O": "var(--nx-aetherion)",
};

export const toGasShares = (gases: readonly GasShare[]): Share[] =>
  gases.map(({ name, formula, percent }) => ({
    name,
    symbol: formula,
    value: percent,
    colour: gasColours[formula] ?? "var(--text-muted)",
  }));

const tint = (colour: string, percent: number) =>
  `color-mix(in srgb, ${colour} ${percent}%, var(--bg-surface))`;

/** Dark enough for white text. Tiles are told apart by their labels, the tints only help. */
const tileColours = [
  tint("var(--nx-aetherion)", 32),
  tint("var(--nx-aetherion)", 56),
  tint("var(--accent-signal)", 50),
  tint("var(--accent-secondary)", 60),
];

export const toTiles = (parts: readonly { name: string; percent: number }[]): Share[] =>
  parts.map(({ name, percent }, index) => ({
    name,
    value: percent,
    colour: tileColours[index % tileColours.length] as string,
  }));

const latitudeStep = 10;

function formatLatitude(degrees: number): string {
  if (degrees === 0) return "Equator";
  return `${Math.abs(degrees)}° ${degrees < 0 ? "S" : "N"}`;
}

export const toLatitudeSamples = (profile: readonly number[]) =>
  profile.map((value, index) => ({ label: formatLatitude(index * latitudeStep - 90), value }));

/** The most recent readings. With `group` above 1, each bar is the peak of that many cycles. */
export function toEnergyBars(
  { lastCycle, readings, events }: PlanetAnalysis["energy"],
  { count, group = 1 }: { count: number; group?: number },
): Bar[] {
  const recent = readings.slice(-count);
  return Array.from({ length: Math.ceil(recent.length / group) }, (_, index) => {
    const values = recent.slice(index * group, (index + 1) * group);
    const cycles = values.map((_, offset) =>
      shiftCycle(lastCycle, index * group + offset - (recent.length - 1)),
    );
    const first = cycles[0] ?? lastCycle;
    const last = cycles.at(-1) ?? lastCycle;
    return {
      label: first === last ? `Cycle ${first}` : `${first} – ${last}`,
      value: Math.max(...values),
      event: events.find(({ cycle }) => cycles.includes(cycle))?.title,
    };
  });
}
