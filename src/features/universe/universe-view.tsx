import { getGalaxy } from "@/entities/galaxy";
import { formatCoordinates } from "@/shared/lib/format";
import { MetaPill } from "@/shared/ui";
import { RegionPanel } from "./hud/region-panel";
import { UniverseCanvas } from "./scene/universe-canvas";

/**
 * Full-screen explorer. The scene owns the viewport and the HUD floats on top.
 * TODO(universe): left navigation, object panel, bottom controls, layer selector and minimap.
 */
export function UniverseView() {
  const galaxy = getGalaxy("aetherion");
  return (
    <div className="relative h-dvh overflow-hidden bg-scene">
      <div className="absolute inset-0">
        <UniverseCanvas />
      </div>
      <div className="pointer-events-none absolute inset-x-4 top-20 flex md:inset-x-6 md:top-24">
        {galaxy.coordinates && (
          <MetaPill
            tone="new-signal"
            label="Region"
            value={formatCoordinates(galaxy.coordinates)}
          />
        )}
      </div>
      <div className="absolute inset-x-4 bottom-24 md:inset-x-auto md:right-6 lg:bottom-6">
        <RegionPanel galaxy={galaxy} />
      </div>
      <p className="pointer-events-none absolute bottom-6 left-6 hidden type-data-s text-ink-muted lg:block">
        DRAG orbit · SCROLL zoom
      </p>
    </div>
  );
}
