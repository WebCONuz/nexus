import { useId } from "react";
import { createRandom } from "@/shared/lib/random";

const TILE = 960;
const random = createRandom(2291);
const stars = Array.from({ length: 130 }, () => ({
  x: Math.round(random() * TILE),
  y: Math.round(random() * TILE),
  r: Number((0.4 + random() ** 4 * 1.1).toFixed(2)),
  opacity: Number((0.2 + random() * 0.6).toFixed(2)),
}));

/** Static stars that tile, so they fill a section of any width. */
export function StarBackdrop() {
  const id = useId();
  return (
    <svg aria-hidden className="absolute inset-0 size-full fill-ink">
      <pattern id={id} width={TILE} height={TILE} patternUnits="userSpaceOnUse">
        {stars.map(({ x, y, r, opacity }) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} opacity={opacity} />
        ))}
      </pattern>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
