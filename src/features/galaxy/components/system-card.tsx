import Link from "next/link";
import { getObjectHref } from "@/entities/catalog";
import { getStarColour, type StarSystem } from "@/entities/star-system";
import { messages } from "@/shared/i18n";
import { createRandom } from "@/shared/lib/random";

const texts = messages.galaxy.systems;

/** A star system as its orbits, seen at an angle. */
export function SystemCard({ system }: { system: StarSystem }) {
  const { name, spectral, planetCount, habitableCount, tag } = system;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-line-subtle bg-surface transition-colors duration-base hover:border-line-strong">
      <Orbits system={system} />
      <div className="flex flex-1 flex-col p-5">
        <p className="type-data-s text-ink-muted uppercase">{spectral}</p>
        <h3 className="mt-2 type-h4">
          <Link href={getObjectHref(system)} className="after:absolute after:inset-0">
            {name}
          </Link>
        </h3>
        <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
          {[
            { label: texts.planets, value: planetCount },
            { label: texts.habitable, value: habitableCount },
          ].map(({ label, value }) => (
            <div key={label} className="flex flex-row-reverse items-baseline gap-1.5">
              <dt className="text-ink-muted type-body-s">{label}</dt>
              <dd className="type-data-m">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-auto pt-4 type-data-s text-signal">{tag}</p>
      </div>
    </article>
  );
}

function Orbits({ system }: { system: StarSystem }) {
  const { id, planetCount: count } = system;
  const star = { fill: `var(${getStarColour(system)})` };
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
      <circle r={16} style={star} className="opacity-15" />
      <circle r={7} style={star} />
    </svg>
  );
}
