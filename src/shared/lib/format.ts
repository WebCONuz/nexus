const numberFormat = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 });

/** 18140 → "18,140". Uses a true minus sign, as the design does. */
export function formatNumber(value: number): string {
  return numberFormat.format(value).replace("-", "−");
}

export function formatPercent(value: number): string {
  return `${formatNumber(value)}%`;
}

export interface CoordinateParts {
  sector: string;
  ra?: string | undefined;
  dec?: string | undefined;
}

/** "AE-04 · 21h 14m 08s · +34° 12′ 51″". Compact drops seconds and declination for cards. */
export function formatCoordinates(
  { sector, ra, dec }: CoordinateParts,
  { compact = false }: { compact?: boolean } = {},
): string {
  if (!compact) return [sector, ra, dec].filter(Boolean).join(" · ");
  return [sector, ra?.split(" ").slice(0, 2).join(" ")].filter(Boolean).join(" · ");
}

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"] as const;

export function toRoman(value: number): string {
  const numeral = ROMAN[value - 1];
  if (!numeral) throw new RangeError(`No numeral for ${value}`);
  return numeral;
}
