import { formatNumber } from "./format";

export const unitSystems = ["metric", "imperial"] as const;
export type UnitSystem = (typeof unitSystems)[number];

/** A figure and its unit, for layouts that set the two apart. */
export interface Measure {
  value: string;
  unit: string;
}

const KM_PER_MILE = 1.609344;

/** Lengths above a million are written short: "24.6 M km". */
export function toLength(km: number, units: UnitSystem): Measure {
  const length = units === "imperial" ? km / KM_PER_MILE : km;
  const unit = units === "imperial" ? "mi" : "km";
  return length >= 1e6
    ? { value: formatNumber(Math.round(length / 1e5) / 10), unit: `M ${unit}` }
    : { value: formatNumber(Math.round(length)), unit };
}

/** The bare number, for charts. */
export const convertTemperature = (celsius: number, units: UnitSystem) =>
  units === "imperial" ? celsius * 1.8 + 32 : celsius;

export const getDegreeSign = (units: UnitSystem) => (units === "imperial" ? "°F" : "°C");

/** Whole degrees after a conversion (+ 0 turns −0 into 0). A measured value keeps its decimals. */
export function toTemperature(celsius: number, units: UnitSystem): Measure {
  const degrees = convertTemperature(celsius, units);
  return {
    value: formatNumber(units === "imperial" ? Math.round(degrees) + 0 : degrees),
    unit: getDegreeSign(units),
  };
}

const join = ({ value, unit }: Measure) => `${value} ${unit}`;

/** "18,140 km" or "11,272 mi". */
export const formatLength = (km: number, units: UnitSystem) => join(toLength(km, units));
/** "−12 °C" or "10 °F". */
export const formatTemperature = (celsius: number, units: UnitSystem) =>
  join(toTemperature(celsius, units));
