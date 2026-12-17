import type { CSSProperties } from "react";
import { cn } from "@/shared/lib/cn";
import { GlowDot, type StatusTone } from "@/shared/ui";

interface Contact {
  /** Clockwise from north, in degrees. */
  bearing: number;
  /** Distance from the centre, 0–1. */
  range: number;
  tone: StatusTone;
}

/** A picture of the search, not positions of planets. */
const contacts: readonly Contact[] = [
  { bearing: 27, range: 0.62, tone: "new-signal" },
  { bearing: 66, range: 0.68, tone: "new-signal" },
  { bearing: 128, range: 0.6, tone: "partial" },
  { bearing: 204, range: 0.54, tone: "neutral" },
  { bearing: 236, range: 0.86, tone: "neutral" },
  { bearing: 258, range: 0.7, tone: "neutral" },
  { bearing: 306, range: 0.58, tone: "info" },
];

/** Seconds per sweep. Matches --animate-sweep and --animate-contact. */
const SWEEP = 6;
const RINGS = [1, 0.75, 0.5, 0.25];

/** Tilted radar. Each contact lights up as the beam passes over it. */
export function Radar({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("relative aspect-13/10", className)}>
      {RINGS.map((size, index) => (
        <span
          key={size}
          className={cn(
            "absolute top-1/2 left-1/2 -translate-1/2 rounded-[50%] border border-line",
            index % 2 === 1 && "border-dashed",
          )}
          style={{ width: `${size * 100}%`, height: `${size * 100}%` }}
        />
      ))}
      <span className="absolute inset-y-0 left-1/2 w-px bg-line-subtle" />
      <span className="absolute inset-x-0 top-1/2 h-px bg-line-subtle" />

      {/* A circle squashed into the tilted plane, so the beam itself stays round. */}
      <div className="absolute top-1/2 left-0 aspect-square w-full -translate-y-1/2 scale-y-77">
        <div className="size-full animate-sweep rounded-full bg-[conic-gradient(from_0deg,transparent_290deg,--alpha(var(--accent-signal)/45%)_359deg,transparent_360deg)]" />
      </div>

      {contacts.map(({ bearing, range, tone }) => {
        const angle = (bearing / 180) * Math.PI;
        const style: CSSProperties = {
          left: `${50 + Math.sin(angle) * range * 50}%`,
          top: `${50 - Math.cos(angle) * range * 50}%`,
          animationDelay: `${(bearing / 360 - 1) * SWEEP}s`,
        };
        return (
          <span key={bearing} className="absolute -translate-1/2 animate-contact" style={style}>
            <span className="grid size-4 place-items-center rounded-full border border-ink/20">
              <GlowDot tone={tone} />
            </span>
          </span>
        );
      })}
      <span className="absolute top-1/2 left-1/2 size-2 -translate-1/2 rounded-full bg-ink shadow-[0_0_10px_var(--text-primary)]" />
    </div>
  );
}
