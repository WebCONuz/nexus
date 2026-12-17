import type { Atmosphere, CarbonDioxide, PlanetDetail } from "@/entities/planet";
import type { Bar, Share } from "@/shared/charts";
import { messages } from "@/shared/i18n";

const texts = messages.planet.analysis;

/** A gas keeps its colour in every chart. Neighbours stay apart for colour-blind readers too. */
const gasColours: Record<string, string> = {
  "N₂": "var(--accent-signal)",
  "O₂": "var(--accent-primary)",
  Ar: "var(--nx-umbra)",
};

export const toGasShares = (gases: Atmosphere["gases"]): Share[] =>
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
  tint("var(--nx-aetherion)", 56),
  tint("var(--nx-umbra)", 40),
  tint("var(--status-explored)", 34),
  tint("var(--accent-signal)", 50),
];

export const toTiles = (parts: PlanetDetail["coverage"]): Share[] =>
  parts.map(({ name, percent }, index) => ({
    name,
    value: percent,
    colour: tileColours[index % tileColours.length] as string,
  }));

const LATITUDE_STEP = 10;
/** How much colder the poles are than the equator, in °C. */
const POLAR_DROP = 60;

function formatLatitude(degrees: number): string {
  if (degrees === 0) return texts.equator;
  return degrees < 0 ? texts.south(-degrees) : texts.north(degrees);
}

/**
 * An estimate, not a measurement: flat in the tropics, steep in the middle latitudes. The mean over
 * the globe comes to 15 °C, as the fact sheet says.
 */
export const toLatitudeSamples = (equatorC: number) =>
  Array.from({ length: 180 / LATITUDE_STEP + 1 }, (_, index) => {
    const latitude = index * LATITUDE_STEP - 90;
    const value = equatorC - POLAR_DROP * Math.sin((latitude * Math.PI) / 180) ** 4;
    return { label: formatLatitude(latitude), value: Math.round(value) };
  });

/** The latest year stands out. */
export const toCarbonBars = ({ series }: CarbonDioxide): Bar[] =>
  series.map(({ year, value }, index) => ({
    label: String(year),
    value,
    accent: index === series.length - 1,
  }));
