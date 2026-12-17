"use client";

import { WorldSwatch } from "@/entities/star-system";
import { OrbitIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { useReducedMotion } from "@/shared/motion";
import { useWebGLSupport } from "@/shared/three/use-webgl-support";
import { GlassPanel } from "@/shared/ui";
import { useSystemSelection } from "./system-selection";

const itemClass = (active: boolean) =>
  cn(
    "flex h-12.5 items-center gap-2 rounded-lg border px-1.5 pr-3 font-mono text-[15px] transition-colors duration-fast",
    active
      ? "border-signal/60 bg-ink/12 text-ink"
      : "border-transparent text-ink-secondary hover:bg-ink/8",
  );

/** The named worlds of the system, from the star outwards. */
export function WorldSelector({ className }: { className?: string }) {
  const { system, worlds, selected, select } = useSystemSelection();
  const webgl = useWebGLSupport();
  const reduced = useReducedMotion();
  const named = worlds.filter(({ name }) => name);

  return (
    <div className={cn("flex min-w-0 flex-col items-center gap-3", className)}>
      {webgl && !reduced && (
        <p className="type-data-s text-ink-muted uppercase">
          Drag to orbit{named.length > 0 && " · Select a planet"}
        </p>
      )}
      {named.length > 0 && (
        <GlassPanel className="pointer-events-auto max-w-full p-2">
          <ul
            aria-label={`Planets of ${system.name}`}
            className="scrollbar-none flex gap-1 overflow-x-auto"
          >
            <li className="shrink-0">
              <button
                type="button"
                aria-label="Whole system"
                aria-pressed={!selected}
                onClick={() => select(undefined)}
                className={itemClass(!selected)}
              >
                <span className="flex size-8 items-center justify-center">
                  <OrbitIcon size={18} />
                </span>
                All
              </button>
            </li>
            {named.map((world) => {
              const active = world.index === selected?.index;
              return (
                <li key={world.index} className="shrink-0">
                  <button
                    type="button"
                    aria-label={world.name}
                    aria-pressed={active}
                    title={world.name}
                    onClick={() => select(world.index)}
                    className={itemClass(active)}
                  >
                    <WorldSwatch world={world} />
                    {world.numeral}
                  </button>
                </li>
              );
            })}
          </ul>
        </GlassPanel>
      )}
    </div>
  );
}
