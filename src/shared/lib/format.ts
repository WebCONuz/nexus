const numberFormat = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 });

/** 18140 → "18,140". Uses a true minus sign, as the design does. */
export function formatNumber(value: number): string {
  return numberFormat.format(value).replace("-", "−");
}

export function formatPercent(value: number): string {
  return `${formatNumber(value)}%`;
}

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

/** "Just now", "5 min ago", "3 h ago", "2 d ago", and the date after a month. */
export function formatTimeAgo(time: number, now: number): string {
  const minutes = Math.floor((now - time) / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  return days <= 30 ? `${days} d ago` : dateFormat.format(time);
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
