"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { getGalaxy } from "@/entities/galaxy";
import {
  FullscreenIcon,
  GridIcon,
  LayersIcon,
  OrbitIcon,
  PlusIcon,
  ResetIcon,
  ZoomOutIcon,
} from "@/shared/icons";
import { transitions, useReducedMotion } from "@/shared/motion";
import { useWebGLSupport } from "@/shared/three/use-webgl-support";
import { GlassPanel, IconButton } from "@/shared/ui";
import { overview, ZOOM_RANGE, zoomBy, type MapGalaxyId, type MapView } from "../model/galaxy-map";
import { GalaxyMapStill } from "./galaxy-map-still";
import { GalaxyPanel } from "./galaxy-panel";
import { GalaxySwitcher } from "./galaxy-switcher";

const GalaxyMapScene = dynamic(() => import("../scene/galaxy-map-scene"), {
  ssr: false,
  loading: () => <GalaxyMapStill selected="aetherion" />,
});

/** The live map with its controls, the selected galaxy and the switcher. */
export function UniverseMap() {
  const map = useRef<HTMLDivElement>(null);
  // Loaded shortly before it scrolls into view, so the hero has the GPU to itself.
  const near = useInView(map, { once: true, margin: "600px" });
  const webgl = useWebGLSupport();
  const reduced = useReducedMotion();
  const live = webgl && !reduced;

  const [selected, setSelected] = useState<MapGalaxyId>("aetherion");
  const [view, setView] = useState<MapView>(overview);
  const [showRoutes, setShowRoutes] = useState(true);
  const [showGrid, setShowGrid] = useState(true);

  const select = (id: MapGalaxyId) => {
    setSelected(id);
    setView({ focus: id, zoom: 0 });
  };
  const toggleFullscreen = () => {
    // Either call rejects when the browser refuses. The map simply stays as it is.
    const request = document.fullscreenElement
      ? document.exitFullscreen()
      : map.current?.requestFullscreen();
    request?.catch(() => undefined);
  };

  return (
    <>
      <div
        ref={map}
        className="group/map fullscreen:bg-canvas relative isolate h-96 md:-mt-8 md:h-170"
      >
        <div className="group-fullscreen/map:mask-none absolute inset-0 mask-y-from-88%">
          {near && live ? (
            <GalaxyMapScene
              view={view}
              selected={selected}
              onSelect={select}
              showRoutes={showRoutes}
              showGrid={showGrid}
              track={map}
            />
          ) : (
            <GalaxyMapStill selected={selected} />
          )}
        </div>

        {live && (
          <>
            <GlassPanel
              radius="full"
              role="group"
              aria-label="Map controls"
              className="absolute! top-1/2 right-[max(1rem,calc(50%-680px))] z-10 flex -translate-y-1/2 flex-col gap-1 p-1.5 max-md:hidden"
            >
              <IconButton
                variant="ghost"
                size="sm"
                icon={PlusIcon}
                label="Zoom in"
                disabled={view.zoom === ZOOM_RANGE.max}
                onClick={() => setView(zoomBy(view, 1))}
              />
              <IconButton
                variant="ghost"
                size="sm"
                icon={ZoomOutIcon}
                label="Zoom out"
                disabled={view.zoom === ZOOM_RANGE.min}
                onClick={() => setView(zoomBy(view, -1))}
              />
              <IconButton
                variant="ghost"
                size="sm"
                icon={ResetIcon}
                label="Show all galaxies"
                onClick={() => setView({ ...overview, resetAngle: true })}
              />
              <IconButton
                variant="ghost"
                size="sm"
                icon={LayersIcon}
                label="Signal paths"
                active={showRoutes}
                onClick={() => setShowRoutes(!showRoutes)}
              />
              <IconButton
                variant="ghost"
                size="sm"
                icon={GridIcon}
                label="Galactic plane"
                active={showGrid}
                onClick={() => setShowGrid(!showGrid)}
              />
              <IconButton
                variant="ghost"
                size="sm"
                icon={FullscreenIcon}
                label="Full screen"
                onClick={toggleFullscreen}
              />
            </GlassPanel>
            <p className="pointer-events-none absolute inset-x-0 bottom-2 page-container flex items-center gap-2.5 type-data-s text-ink-muted uppercase">
              <OrbitIcon className="size-4" />
              <span className="max-md:hidden">
                Drag to orbit · Scroll to travel · Click to focus
              </span>
              <span className="md:hidden">Swipe to orbit · Tap to focus</span>
            </p>
          </>
        )}
      </div>

      <div className="relative page-container mt-6 grid gap-6 lg:grid-cols-[1fr_minmax(0,400px)] lg:items-start lg:gap-12">
        <GlassPanel
          className="p-6 max-lg:order-last lg:grid lg:min-h-87.5 lg:content-center"
          aria-live="polite"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={selected}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: transitions.fast }}
              transition={transitions.panel}
            >
              <GalaxyPanel galaxy={getGalaxy(selected)} />
            </motion.div>
          </AnimatePresence>
        </GlassPanel>
        <GalaxySwitcher selected={selected} onSelect={select} />
      </div>
    </>
  );
}
