import Image from "next/image";
import { galaxies } from "@/entities/galaxy";
import { getEntityArtwork } from "@/shared/config/assets";
import { cn } from "@/shared/lib/cn";
import { mapGalaxies, type MapGalaxyId } from "../model/galaxy-map";
import { GalaxyLabel } from "./galaxy-label";

/** The map without WebGL: the same arrangement, from photographs. */
export function GalaxyMapStill({ selected }: { selected: MapGalaxyId }) {
  return (
    <div className="pointer-events-none absolute inset-0">
      {galaxies.map((galaxy) => {
        const { left, top, width, height } = mapGalaxies[galaxy.galaxyId].still;
        const active = galaxy.galaxyId === selected;
        return (
          <div
            key={galaxy.id}
            className="absolute -translate-1/2"
            style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}
          >
            <div
              className={cn(
                "absolute inset-0 mask-radial-from-25% mask-radial-to-70% transition-opacity duration-slow",
                !active && "opacity-60",
              )}
            >
              <Image
                src={getEntityArtwork(galaxy.id).src}
                alt=""
                fill
                sizes="45vw"
                className="object-cover"
              />
            </div>
            <div className="absolute top-full left-1/2 -translate-x-1/2">
              <GalaxyLabel galaxy={galaxy} selected={active} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
