"use client";

import { useUnits } from "@/features/settings";
import { thermalRamp } from "@/shared/config/assets";
import { formatTemperature } from "@/shared/lib/units";
import { useReducedMotion } from "@/shared/motion";
import { useWebGLSupport } from "@/shared/three/use-webgl-support";
import { SegmentedControl } from "@/shared/ui";
import { usePlanetLayers } from "./planet-layers";

const options = [
  { value: "surface", label: "Surface" },
  { value: "clouds", label: "Clouds" },
  { value: "thermal", label: "Thermal" },
] as const;
const ramp = `linear-gradient(90deg, ${thermalRamp.map((token) => `var(${token})`).join(", ")})`;

export interface PlanetLayerSwitchProps {
  /** Surface temperatures in °C. They put numbers on the thermal scale. */
  temperature?: readonly number[] | undefined;
}

export function PlanetLayerSwitch({ temperature }: PlanetLayerSwitchProps) {
  const { layer, setLayer } = usePlanetLayers();
  const webgl = useWebGLSupport();
  const reduced = useReducedMotion();
  const units = useUnits();
  const [cold, hot] = temperature
    ? [Math.min(...temperature), Math.max(...temperature)].map((t) => formatTemperature(t, units))
    : ["Cooler", "Warmer"];

  return (
    <div className="mt-10 flex min-h-11.5 flex-wrap items-center gap-x-5 gap-y-3">
      <SegmentedControl
        label="Planet layer"
        options={options}
        value={layer}
        onValueChange={setLayer}
        className="bg-scene/60 backdrop-blur-md"
      />
      {layer === "thermal" ? (
        <p className="flex items-center gap-2.5 type-data-s text-ink-secondary">
          <span className="sr-only">Scale from</span>
          {cold}
          <span aria-hidden className="h-1.5 w-28 rounded-full" style={{ background: ramp }} />
          <span className="sr-only">to</span>
          {hot}
        </p>
      ) : (
        webgl && !reduced && <p className="type-data-s text-ink-muted uppercase">Drag to rotate</p>
      )}
    </div>
  );
}
