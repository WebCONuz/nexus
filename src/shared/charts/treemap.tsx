"use client";

import { useState } from "react";
import { cn } from "@/shared/lib/cn";
import { formatPercent } from "@/shared/lib/format";
import { treemapTiles } from "./geometry";
import type { Share } from "./share";

/** Shape the layout is computed for. The box itself may be narrower. */
const ASPECT = 2.6;

export interface TreemapProps {
  label: string;
  /** Largest first. */
  shares: readonly Share[];
}

/** Areas in proportion to their share. Names that do not fit a tile are still in the list below. */
export function Treemap({ label, shares }: TreemapProps) {
  const [active, setActive] = useState<string>();
  const tiles = treemapTiles(
    shares.map(({ value }) => value),
    ASPECT,
  );
  const highlight = (name: string) => ({
    onPointerEnter: () => setActive(name),
    onPointerLeave: () => setActive(undefined),
  });
  const dimmed = (name: string) => active !== undefined && active !== name;

  return (
    <div>
      <div aria-hidden className="relative -m-0.5 h-50">
        {shares.map(({ name, value, colour }, index) => {
          const tile = tiles[index];
          if (!tile) return null;
          return (
            <div
              // Tiles keep their place when the data changes, so they glide to the new size.
              key={index}
              data-part="tile"
              className="@container absolute p-0.5 transition-[left,top,width,height] duration-slow ease-in-out"
              style={{
                left: `${tile.x}%`,
                top: `${tile.y}%`,
                width: `${tile.width}%`,
                height: `${tile.height}%`,
              }}
              {...highlight(name)}
            >
              <div
                className={cn(
                  "flex size-full flex-col justify-between rounded-[10px] p-2.5 transition-opacity duration-base",
                  dimmed(name) && "opacity-45",
                )}
                style={{ background: colour }}
              >
                <span className="hidden type-data-m @min-[38px]:block">{formatPercent(value)}</span>
                <span className="hidden truncate type-body-s @min-[104px]:block">{name}</span>
              </div>
            </div>
          );
        })}
      </div>
      <ul aria-label={label} className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5">
        {shares.map(({ name, value, colour }) => (
          <li
            key={name}
            className={cn(
              "flex items-center gap-2 text-ink-secondary transition-opacity duration-base type-body-s",
              dimmed(name) && "opacity-50",
            )}
            {...highlight(name)}
          >
            <span aria-hidden className="size-2.5 rounded-[3px]" style={{ background: colour }} />
            {name}
            <span className="sr-only">{formatPercent(value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
