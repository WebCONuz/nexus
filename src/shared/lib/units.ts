import { messages } from "@/shared/i18n";
import { formatCompact, formatNumber } from "./format";

/** Units for distances between stars and galaxies: light years, parsecs, astronomical units. */
export const distanceUnits = ["ly", "pc", "au"] as const;
export type DistanceUnit = (typeof distanceUnits)[number];

const LY_PER_PARSEC = 3.26156;
const AU_PER_LY = 63_241;
const KM_PER_AU = 149_597_870.7;

/** The bare number, for charts. */
export function convertDistance(lightYears: number, unit: DistanceUnit): number {
  if (unit === "pc") return lightYears / LY_PER_PARSEC;
  return unit === "au" ? lightYears * AU_PER_LY : lightYears;
}

export const kmToAu = (km: number) => km / KM_PER_AU;
export const kmToLightYears = (km: number) => km / KM_PER_AU / AU_PER_LY;

/** Three digits are as many as the sources give, so a conversion must not add precision. */
const round = (value: number) => Number(value.toPrecision(3));

/** "27 000 yorugʻlik yili", "8 280 parsek", "1,71 mlrd a.b." */
export function formatDistance(
  lightYears: number,
  unit: DistanceUnit,
  { short = false }: { short?: boolean } = {},
): string {
  const distance = convertDistance(lightYears, unit);
  const name = (short ? messages.units.short : messages.units.long)[unit];
  return `${formatCompact(unit === "ly" ? distance : round(distance))} ${name}`;
}

/** "12 756 km", "149,6 mln km" */
export const formatLength = (km: number) =>
  `${km >= 1e6 ? formatCompact(km) : formatNumber(km, 0)} km`;

/** "−65 °C" */
export const formatTemperature = (celsius: number) => `${formatNumber(celsius, 1)} °C`;

const escapeForPattern = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const { short, long, million, billion } = messages.units;
const FIGURE = String.raw`\d[\d ]*(?:,\d+)?`;
const scaleOf: Readonly<Record<string, number>> = { [million]: 1e6, [billion]: 1e9 };

/** "27 000 yorugʻlik yili", "53–55 mln yorugʻlik yili", "4,24 y.y." */
const lightYearsPattern = new RegExp(
  `(?:(${FIGURE})–)?(${FIGURE})(?:\\s(${million}|${billion}))?\\s` +
    `(${escapeForPattern(long.ly)}|${escapeForPattern(short.ly)})`,
  "g",
);

const parseFigure = (text: string) => Number(text.replaceAll(" ", "").replace(",", "."));

/** Rewrites every distance in light years inside a text. The other words stay as they are. */
export function convertDistances(text: string, unit: DistanceUnit): string {
  if (unit === "ly") return text;
  return text.replace(
    lightYearsPattern,
    (_match, from: string | undefined, to: string, scale: string | undefined, name: string) => {
      const convert = (figure: string) =>
        formatDistance(parseFigure(figure) * (scaleOf[scale ?? ""] ?? 1), unit, {
          short: name === short.ly,
        });
      return from ? `${convert(from)} – ${convert(to)}` : convert(to);
    },
  );
}

/** The first distance in a text, in light years. */
export function parseLightYears(text: string): number | undefined {
  const [match] = text.matchAll(lightYearsPattern);
  return match?.[2] === undefined
    ? undefined
    : parseFigure(match[2]) * (scaleOf[match[3] ?? ""] ?? 1);
}

const kilometresPattern = new RegExp(`(${FIGURE})(?:\\s(${million}|${billion}))?\\skm`);

/** The first distance in kilometres in a text. */
export function parseKilometres(text: string): number | undefined {
  const match = kilometresPattern.exec(text);
  return match?.[1] === undefined
    ? undefined
    : parseFigure(match[1]) * (scaleOf[match[2] ?? ""] ?? 1);
}
