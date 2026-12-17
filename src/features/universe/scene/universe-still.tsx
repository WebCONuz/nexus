import Image from "next/image";
import { getArtwork } from "@/entities/core";
import { galaxies } from "@/entities/galaxy";
import { getWorldOffset, getWorlds } from "@/entities/star-system";
import { useUnits } from "@/features/settings";
import { cn } from "@/shared/lib/cn";
import { convertDistances } from "@/shared/lib/units";
import { MarkerTag } from "../hud/marker-tag";
import type { Focus, Layer } from "../model/focus";
import { HOME_GALAXY, regions, type Point } from "../model/layout";
import { getMarkers } from "../model/markers";

interface UniverseStillProps {
  focus: Focus;
  layer: Layer;
  labelled: boolean;
  onSelect: (id: string) => void;
}

/** The map without a camera, for reduced motion and missing WebGL. Same objects, same clicks. */
export function UniverseStill({ focus, layer, labelled, onSelect }: UniverseStillProps) {
  const unit = useUnits();
  if (focus.level === "system") return <SystemStill system={focus.system} onSelect={onSelect} />;
  if (focus.level !== "region") return <ObjectStill focus={focus} />;

  // The galaxies need the whole picture. The other layers frame the Milky Way.
  const close = layer !== "galaxies";
  const place = ([x, , z]: Point) =>
    close
      ? { left: `${50 + x * 4.1}%`, top: `${50 + z * 3}%` }
      : { left: `${50 + x * 2}%`, top: `${66 + z * 1.7}%` };
  return (
    <div className="absolute inset-0 overflow-hidden">
      {galaxies
        .filter(({ id }) => !close || id === HOME_GALAXY)
        .map((galaxy) => {
          const { id, galaxyId } = galaxy;
          const { position, radius } = regions[galaxyId];
          const width = radius * (close ? 9 : 4.6);
          return (
            <div
              key={id}
              style={{ ...place(position), width: `${width}%`, height: `${width * 0.75}%` }}
              className="absolute -translate-1/2 mask-radial-from-20% mask-radial-to-70%"
            >
              <Image
                src={getArtwork(galaxy).src}
                alt=""
                fill
                sizes="90vw"
                className={cn("object-cover", id === focus.object.id ? "opacity-80" : "opacity-60")}
              />
            </div>
          );
        })}
      {getMarkers(layer).map((marker) => (
        <div key={marker.id} style={place(marker.position)} className="absolute -translate-1/2">
          <MarkerTag
            marker={marker}
            note={convertDistances(marker.note, unit)}
            labelled={labelled}
            onSelect={onSelect}
          />
        </div>
      ))}
    </div>
  );
}

function ObjectStill({ focus }: { focus: Focus }) {
  const artwork = getArtwork(focus.object);
  return (
    <div className="absolute top-[30%] left-1/2 aspect-square w-[min(80vw,62vh)] -translate-1/2 overflow-hidden mask-radial-from-60% mask-radial-to-100% mask-radial-closest-side md:top-1/2 max-xl:md:left-[36%]">
      <Image
        src={artwork.src}
        alt=""
        fill
        sizes="(max-width: 767px) 80vw, 62vh"
        style={{ objectPosition: artwork.position }}
        className="object-cover"
      />
    </div>
  );
}

function SystemStill({
  system,
  onSelect,
}: {
  system: Extract<Focus, { level: "system" }>["system"];
  onSelect: (id: string) => void;
}) {
  const worlds = getWorlds(system);
  return (
    <svg
      viewBox="-3.5 -2 7 4"
      aria-hidden
      className="absolute inset-0 size-full max-md:h-1/2 md:w-[calc(100%-400px)]"
    >
      <circle r={0.34} className="fill-warning/25 blur-[2px]" />
      <circle r={0.14} className="fill-ink" />
      {worlds.map((world) => {
        const [x, , z] = getWorldOffset(world, 0);
        const { index, name, planetId, orbitRadius, look } = world;
        return (
          <g key={index}>
            <ellipse
              rx={orbitRadius}
              ry={orbitRadius * 0.45}
              strokeWidth={0.006}
              strokeDasharray="0.04 0.05"
              className="fill-none stroke-ink-muted"
            />
            <g
              data-marker={planetId}
              onClick={() => planetId && onSelect(planetId)}
              transform={`translate(${x} ${z * 0.45})`}
              className={cn(planetId && "cursor-pointer")}
            >
              <circle r={look.radius} style={{ fill: `var(${look.mid})` }} />
              {name && (
                <text
                  x={look.radius + 0.05}
                  y={0.03}
                  fontSize={0.1}
                  className={cn("font-mono", planetId ? "fill-ink" : "fill-ink-muted")}
                >
                  {name}
                </text>
              )}
            </g>
          </g>
        );
      })}
    </svg>
  );
}
