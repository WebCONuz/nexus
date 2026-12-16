import Link from "next/link";
import { statusLabels } from "@/entities/core";
import type { StarSystem } from "@/entities/star-system";
import { routes } from "@/shared/config/routes";
import { cn } from "@/shared/lib/cn";
import { createRandom } from "@/shared/lib/random";
import { StatusTag } from "@/shared/ui";

/** Star colour by the first letter of the spectral class. */
const starColour: Readonly<Record<string, string>> = {
  A: "fill-ink",
  G: "fill-partial",
  K: "fill-(--nx-umbra-300)",
  M: "fill-umbra",
};

/** A star system as its orbits, seen at an angle. */
export function SystemCard({ system }: { system: StarSystem }) {
  const { id, name, starClass, classification, planetCount, moonCount, status } = system;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-line-subtle bg-surface transition-colors duration-base hover:border-line-strong">
      <Orbits id={id} count={planetCount ?? 0} starClass={starClass} />
      <div className="flex flex-1 flex-col p-5">
        <p className="type-data-s text-ink-muted uppercase">
          {[starClass, classification].filter(Boolean).join(" · ")}
        </p>
        <h3 className="mt-2 type-h4">
          <Link href={routes.system(id)} className="after:absolute after:inset-0">
            {name}
          </Link>
        </h3>
        <dl className="mt-3 flex gap-5">
          {[
            { label: "planets", value: planetCount },
            { label: "moons", value: moonCount },
          ].map(
            ({ label, value }) =>
              value !== undefined && (
                <div key={label} className="flex flex-row-reverse items-baseline gap-1.5">
                  <dt className="text-ink-muted type-body-s">{label}</dt>
                  <dd className="type-data-m">{value}</dd>
                </div>
              ),
          )}
        </dl>
        <div className="mt-auto pt-4">
          <StatusTag tone={status}>{statusLabels[status]}</StatusTag>
        </div>
      </div>
    </article>
  );
}

interface OrbitsProps {
  id: string;
  count: number;
  starClass: string | undefined;
}

function Orbits({ id, count, starClass = "" }: OrbitsProps) {
  const random = createRandom([...id].reduce((sum, char) => sum * 31 + char.charCodeAt(0), 7));
  const orbits = Array.from({ length: count }, (_, index) => ({
    radius: 26 + index * (92 / Math.max(count - 1, 5)),
    angle: Math.round(random() * 360),
    size: 1.8 + random() * 1.8,
    // Outer worlds take longer.
    seconds: 18 + index * 9,
  }));
  return (
    <svg aria-hidden viewBox="-130 -62 260 124" className="w-full bg-scene">
      <g transform="rotate(-10) scale(1 0.42)">
        {orbits.map(({ radius, angle, size, seconds }) => (
          <g key={radius}>
            <circle r={radius} className="fill-none stroke-ink/14" strokeWidth={0.8} />
            <g transform={`rotate(${angle})`}>
              <g
                className="animate-drift [animation-play-state:paused] group-hover:[animation-play-state:running]"
                style={{ animationDuration: `${seconds}s` }}
              >
                {/* Undoes the squash of the orbit, so the world stays round enough. */}
                <ellipse cx={radius} rx={size} ry={size * 1.6} className="fill-ink-secondary" />
              </g>
            </g>
          </g>
        ))}
      </g>
      <circle
        r={16}
        className={cn("opacity-15", starColour[starClass.charAt(0)] ?? "fill-aetherion")}
      />
      <circle r={7} className={starColour[starClass.charAt(0)] ?? "fill-aetherion"} />
    </svg>
  );
}
