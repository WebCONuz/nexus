"use client";

import { cn } from "@/shared/lib/cn";
import { useSceneSettings } from "@/shared/three/quality";
import { usePlanetLayers } from "./planet-layers";
import { PlanetVisual } from "./planet-visual";

/** The planet, turned by dragging. On touch screens vertical drags still scroll the page. */
export function PlanetStage({ className }: { className?: string }) {
  const { turn } = usePlanetLayers();
  const { dragSpeed } = useSceneSettings();
  return (
    <div
      data-part="planet"
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        turn?.grab(event);
      }}
      onPointerMove={(event) => turn?.drag(event, event.currentTarget.clientWidth / dragSpeed)}
      onPointerUp={(event) => turn?.release(event)}
      onPointerCancel={(event) => turn?.release(event)}
      className={cn(
        "touch-pan-y select-none motion-safe:cursor-grab motion-safe:active:cursor-grabbing",
        className,
      )}
    >
      <PlanetVisual />
    </div>
  );
}
