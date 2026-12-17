"use client";

import { messages } from "@/shared/i18n";
import { useReducedMotion } from "@/shared/motion";
import { useWebGLSupport } from "@/shared/three/use-webgl-support";
import { SegmentedControl } from "@/shared/ui";
import { getPlanetLayers } from "../model/looks";
import { usePlanetLayers } from "./planet-layers";

const texts = messages.planet;

/** Offers the layers of the planet, and nothing where there is only one. */
export function PlanetLayerSwitch() {
  const { planetId, layer, setLayer } = usePlanetLayers();
  const webgl = useWebGLSupport();
  const reduced = useReducedMotion();
  const layers = getPlanetLayers(planetId);

  return (
    <div className="mt-10 flex min-h-11.5 flex-wrap items-center gap-x-5 gap-y-3">
      {layers.length > 1 && (
        <SegmentedControl
          label={texts.layer.label}
          options={layers.map((value) => ({ value, label: texts.layer[value] }))}
          value={layer}
          onValueChange={setLayer}
          className="bg-scene/60 backdrop-blur-md"
        />
      )}
      {webgl && !reduced && <p className="type-data-s text-ink-muted uppercase">{texts.drag}</p>}
    </div>
  );
}
