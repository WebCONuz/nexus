import { formatPercent } from "@/shared/lib/format";
import type { Share } from "./share";

/** Thin bar split into shares, for cards that have no room for a ring. */
export function ShareBar({ label, shares }: { label: string; shares: readonly Share[] }) {
  return (
    <div>
      <div aria-hidden className="flex h-1.5 gap-0.5">
        {shares.map(({ name, value, colour }) => (
          <div
            key={name}
            className="rounded-full"
            style={{ flex: `${value} 0 0`, background: colour }}
          />
        ))}
      </div>
      <ul aria-label={label} className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
        {shares.map(({ name, value, colour, symbol }) => (
          <li key={name} className="flex items-center gap-1.5 type-data-s text-ink-secondary">
            <span aria-hidden className="size-1.5 rounded-full" style={{ background: colour }} />
            {symbol ?? name} {formatPercent(value)}
          </li>
        ))}
      </ul>
    </div>
  );
}
