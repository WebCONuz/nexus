"use client";

import Link from "next/link";
import { useState } from "react";
import { GalaxyDot, type GalaxyId } from "@/entities/core";
import { galaxies } from "@/entities/galaxy";
import { routes } from "@/shared/config/routes";
import { cn } from "@/shared/lib/cn";

/** Share of the known universe the Explorer has charted. Galaxies differ in size, so no average. */
const OVERALL_PROGRESS = 38.4;

/** In a box of 200 × 200, from the outside in. */
const OUTER_RADIUS = 90;
const RING_STEP = 14;
const CENTRE = 100;

const ringColour: Record<GalaxyId, string> = {
  aetherion: "text-aetherion",
  veloris: "text-veloris",
  umbra: "text-umbra",
  unknown: "text-unknown",
};

/** One orbit per galaxy. Its marker travels as far as the galaxy has been explored. */
export function GalaxyRings() {
  const [active, setActive] = useState<string>();
  const highlighted = galaxies.find(({ id }) => id === active);

  return (
    <>
      <div aria-hidden className="relative size-60 shrink-0 justify-self-center">
        <svg viewBox="0 0 200 200" className="size-full -rotate-90 overflow-visible">
          {galaxies.map(({ id, galaxyId, explorerProgress }, index) => {
            const radius = OUTER_RADIUS - index * RING_STEP;
            const ring = { cx: CENTRE, cy: CENTRE, r: radius, fill: "none" };
            return (
              <g
                key={id}
                data-ring={id}
                onPointerEnter={() => setActive(id)}
                onPointerLeave={() => setActive(undefined)}
                className={cn(
                  "transition-opacity duration-base",
                  ringColour[galaxyId],
                  highlighted && id !== active && "opacity-30",
                )}
              >
                {/* Wider than it looks, so the pointer finds it. */}
                <circle
                  {...ring}
                  strokeWidth={RING_STEP}
                  className="pointer-events-[stroke] stroke-transparent"
                />
                <circle {...ring} strokeWidth={1} className="stroke-ink/14" />
                <circle
                  {...ring}
                  pathLength={100}
                  strokeWidth={4}
                  strokeDasharray={`${explorerProgress} 100`}
                  className="animate-orbit stroke-current"
                />
                <g
                  className="origin-center animate-orbit"
                  style={{ rotate: `${explorerProgress * 3.6}deg` }}
                >
                  <circle cx={CENTRE + radius} cy={CENTRE} r={9} className="fill-current/25" />
                  <circle cx={CENTRE + radius} cy={CENTRE} r={4.5} className="fill-current" />
                </g>
              </g>
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <p className="type-data-m">{highlighted?.explorerProgress ?? OVERALL_PROGRESS}%</p>
          <p className="type-data-s text-ink-muted">{highlighted?.name ?? "Overall"}</p>
        </div>
      </div>
      <div className="w-full lg:max-w-70">
        <p className="type-data-s text-ink-muted uppercase">Exploration progress</p>
        <p className="sr-only">{OVERALL_PROGRESS}% overall</p>
        <ul aria-label="Exploration progress by galaxy" className="mt-3">
          {galaxies.map(({ id, galaxyId, name, explorerProgress }) => (
            <li key={id}>
              <Link
                href={routes.galaxy(id)}
                onPointerEnter={() => setActive(id)}
                onPointerLeave={() => setActive(undefined)}
                onFocus={() => setActive(id)}
                onBlur={() => setActive(undefined)}
                className={cn(
                  "-mx-3 flex items-center justify-between rounded-md px-3 py-2.5 transition-colors duration-fast hover:bg-ink/5",
                  id === active && "bg-ink/5",
                )}
              >
                <span className="flex items-center gap-3 text-ink-secondary type-body-s">
                  <GalaxyDot galaxyId={galaxyId} />
                  {name}
                </span>
                <span className="type-data-m">{explorerProgress}%</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
