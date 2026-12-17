"use client";

import { getStarColour, getWorldOffset, STAR_RADIUS } from "@/entities/star-system";
import { getAsset } from "@/shared/config/assets";
import { cn } from "@/shared/lib/cn";
import { WORLD_SCALE } from "../model/view";
import { useSystemSelection } from "./system-selection";

/** Height of an orbit relative to its width, from the angle of the 3D camera. */
const SQUASH = 0.46;
/** The server and the browser must print the same numbers. */
const round = (value: number) => Math.round(value * 1000) / 1000;

/** The orbits without WebGL or motion, and what ships in the HTML. Same worlds, same clicks. */
export function SystemStill() {
  const { system, worlds, selected, select } = useSystemSelection();
  const reach = (worlds.at(-1)?.orbitRadius ?? 1.2) + 0.3;
  const star = `var(${getStarColour(system)})`;
  return (
    <svg
      aria-hidden
      viewBox={[-reach, -reach * 0.55, reach * 2, reach * 1.1].map(round).join(" ")}
      className="absolute inset-y-0 right-0 size-full lg:w-[calc(100%-max((100%-1200px)/2,8.33%)-420px)]"
    >
      <radialGradient id="star-glow">
        <stop offset="0" style={{ stopColor: star, stopOpacity: 0.9 }} />
        <stop offset="0.35" style={{ stopColor: star, stopOpacity: 0.25 }} />
        <stop offset="1" style={{ stopColor: star, stopOpacity: 0 }} />
      </radialGradient>
      {worlds.map(({ index, orbitRadius }) => {
        const active = index === selected?.index;
        return (
          <ellipse
            key={index}
            rx={round(orbitRadius)}
            ry={round(orbitRadius * SQUASH)}
            strokeWidth={active ? 0.014 : 0.007}
            strokeDasharray={active ? undefined : "0.04 0.05"}
            className={cn("fill-none", active ? "stroke-signal" : "stroke-ink-muted/70")}
          />
        );
      })}
      <circle r={0.75} fill="url(#star-glow)" />
      <clipPath id="star-disc">
        <circle r={STAR_RADIUS} />
      </clipPath>
      {/* The disc of the Sun is 77% of the photograph. */}
      <image
        href={getAsset("sun").src}
        x={-0.26}
        y={-0.26}
        width={0.52}
        height={0.52}
        clipPath="url(#star-disc)"
      />
      {worlds.map((world) => {
        const { index, name, look } = world;
        const [x, , z] = getWorldOffset(world, 0);
        const radius = round(look.radius * WORLD_SCALE);
        return (
          <g
            key={index}
            data-world={name}
            transform={`translate(${round(x)} ${round(z * SQUASH)})`}
            onClick={name ? () => select(index) : undefined}
            className={cn(name && "cursor-pointer")}
          >
            <radialGradient id={`world-${index}`} cx="0.35" cy="0.3" r="0.8">
              <stop offset="0" style={{ stopColor: `var(${look.light})` }} />
              <stop offset="0.45" style={{ stopColor: `var(${look.mid})` }} />
              <stop offset="1" style={{ stopColor: `var(${look.dark})` }} />
            </radialGradient>
            <circle r={radius} fill={`url(#world-${index})`} />
            {look.rings && (
              <ellipse
                rx={round(radius * 1.8)}
                ry={round(radius * 0.6)}
                strokeWidth={0.03}
                transform="rotate(-18)"
                style={{ stroke: `var(${look.light})` }}
                className="fill-none opacity-50"
              />
            )}
            {name && (
              <text
                y={round(radius + 0.17)}
                textAnchor="middle"
                fontSize={0.12}
                className={cn(
                  "font-mono max-md:hidden",
                  index === selected?.index ? "fill-signal" : "fill-ink",
                )}
              >
                {name}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
