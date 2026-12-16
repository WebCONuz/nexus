import Image from "next/image";
import { statusLabels } from "@/entities/core";
import { galaxies, type Galaxy } from "@/entities/galaxy";
import { getEntityArtwork } from "@/shared/config/assets";
import { ArrowRightIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { GlowDot } from "@/shared/ui";
import type { MapGalaxyId } from "../model/galaxy-map";

function describe(galaxy: Galaxy): string {
  const status = statusLabels[galaxy.status];
  if (galaxy.clearance) return `${status} · clearance ${galaxy.clearance}`;
  if (galaxy.status === "uncharted") return `${status} · ${galaxy.exploredPercent}% telemetry`;
  return `${status} · ${galaxy.exploredPercent}%`;
}

interface GalaxySwitcherProps {
  selected: MapGalaxyId;
  onSelect: (id: MapGalaxyId) => void;
}

export function GalaxySwitcher({ selected, onSelect }: GalaxySwitcherProps) {
  return (
    <ul aria-label="Galaxies" className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
      {galaxies.map((galaxy) => {
        const active = galaxy.galaxyId === selected;
        return (
          <li key={galaxy.id}>
            <button
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(galaxy.galaxyId)}
              className={cn(
                "group flex w-full items-center gap-4 rounded-lg border p-2.5 pr-4 text-left transition-colors duration-base",
                active
                  ? "border-line-strong bg-ink/10"
                  : "border-line-subtle bg-canvas/60 hover:border-line hover:bg-ink/5",
              )}
            >
              <Image
                src={getEntityArtwork(galaxy.id).src}
                alt=""
                width={104}
                height={104}
                className="size-13 rounded-md object-cover"
              />
              <span className="min-w-0 flex-1">
                <span className="block type-data-s text-ink uppercase">{galaxy.name}</span>
                <span className="mt-1 flex items-center gap-2 text-ink-secondary type-body-s">
                  <GlowDot tone={galaxy.status} />
                  {describe(galaxy)}
                </span>
              </span>
              <ArrowRightIcon
                className={cn(
                  "shrink-0 transition-[color,translate] duration-base",
                  active ? "text-ink" : "text-ink-muted group-hover:translate-x-1",
                )}
              />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
