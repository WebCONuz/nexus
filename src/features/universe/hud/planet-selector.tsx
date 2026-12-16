import Image from "next/image";
import type { StarSystem } from "@/entities/star-system";
import { getEntityArtwork } from "@/shared/config/assets";
import { cn } from "@/shared/lib/cn";
import { GlassPanel } from "@/shared/ui";
import { getWorlds } from "../model/layout";

interface PlanetSelectorProps {
  system: StarSystem;
  selectedIndex: number | undefined;
  onSelect: (id: string) => void;
}

/** The named worlds of a system, from the star outwards. */
export function PlanetSelector({ system, selectedIndex, onSelect }: PlanetSelectorProps) {
  const worlds = getWorlds(system).filter((world) => world.name);
  if (worlds.length === 0) return null;
  return (
    <GlassPanel radius="xl" className="w-fit max-w-full p-2">
      <ul
        aria-label={`Planets of ${system.name}`}
        className="scrollbar-none flex gap-1 overflow-x-auto"
      >
        {worlds.map(({ index, name, numeral, planetId, look }) => (
          <li key={index} className="shrink-0">
            <button
              type="button"
              aria-label={planetId ? name : `${name}, no survey record`}
              aria-pressed={index === selectedIndex}
              title={planetId ? name : `${name} · No survey record`}
              disabled={!planetId}
              onClick={() => planetId && onSelect(planetId)}
              className={cn(
                "flex h-12.5 items-center gap-2 rounded-lg border px-1.5 pr-3 font-mono text-[15px] transition-colors duration-fast disabled:opacity-45",
                index === selectedIndex
                  ? "border-signal/60 bg-ink/12 text-ink"
                  : "border-transparent text-ink-secondary enabled:hover:bg-ink/8",
              )}
            >
              {planetId ? (
                <Image
                  src={getEntityArtwork(planetId, system.galaxyId).src}
                  alt=""
                  width={36}
                  height={36}
                  className="size-8 rounded-full object-cover"
                />
              ) : (
                <span
                  aria-hidden
                  className="size-8 rounded-full"
                  style={{
                    background: `radial-gradient(circle at 30% 30%, var(${look.light}), var(${look.mid}) 40%, var(${look.dark}) 85%)`,
                  }}
                />
              )}
              {numeral}
            </button>
          </li>
        ))}
      </ul>
    </GlassPanel>
  );
}
