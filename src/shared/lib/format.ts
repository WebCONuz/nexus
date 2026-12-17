import { messages } from "@/shared/i18n";

const NBSP = " ";

/**
 * A number with a decimal comma and no-break spaces between thousands: 12 756, 13,8. Browsers do
 * not all know the Uzbek rules, so the separators are set here and server and client always agree.
 */
export function fmt(value: number, digits = 0): string {
  return write(value, { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

/** As `fmt`, with only the decimals that the number has, up to `maxDigits`. */
export const formatNumber = (value: number, maxDigits = 2) =>
  write(value, { maximumFractionDigits: maxDigits });

/** A true minus sign, as the design uses. `|| 0` turns −0 into 0. */
const write = (value: number, options: Intl.NumberFormatOptions) =>
  new Intl.NumberFormat("en-US", options)
    .format(value || 0)
    .replaceAll(",", NBSP)
    .replace(".", ",")
    .replace("-", "−");

export const formatPercent = (value: number) => `${formatNumber(value)}%`;

const scales = [
  [1e12, messages.units.trillion],
  [1e9, messages.units.billion],
  [1e6, messages.units.million],
] as const;

/** Large numbers in words: "2,5 mln", "149,6 mln", "27 000". Keeps three or more digits. */
export function formatCompact(value: number): string {
  const [size, word] = scales.find(([limit]) => Math.abs(value) >= limit) ?? [1, ""];
  const scaled = value / size;
  const digits = Math.abs(scaled) >= 100 ? (word ? 1 : 0) : Math.abs(scaled) >= 1 ? 2 : 4;
  return [formatNumber(scaled, digits), word].filter(Boolean).join(NBSP);
}

/** "18.11.2026" */
export function formatDate(time: number): string {
  const date = new Date(time);
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`;
}

/** "Hozirgina", "5 daqiqa oldin", "3 soat oldin", "2 kun oldin", and the date after a month. */
export function formatTimeAgo(time: number, now: number): string {
  const minutes = Math.floor((now - time) / 60_000);
  if (minutes < 1) return messages.time.justNow;
  if (minutes < 60) return messages.time.minutesAgo(minutes);
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return messages.time.hoursAgo(hours);
  const days = Math.floor(hours / 24);
  return days <= 30 ? messages.time.daysAgo(days) : formatDate(time);
}
