"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { useHudStyle, useSettingsStore } from "@/features/settings";
import { getEntityArtwork } from "@/shared/config/assets";
import { useHotkey, useIsMobile } from "@/shared/hooks";
import { ArrowRightIcon, OrbitIcon } from "@/shared/icons";
import { formatCoordinates } from "@/shared/lib/format";
import { useReducedMotion } from "@/shared/motion";
import { useWebGLSupport } from "@/shared/three/use-webgl-support";
import { BottomSheet, GlassPanel, MetaPill, ProgressBar } from "@/shared/ui";
import { BottomControls, LayerSelector, type MapControls } from "./hud/bottom-controls";
import { LeftNavigation } from "./hud/left-navigation";
import { Minimap } from "./hud/minimap";
import { MobileControls } from "./hud/mobile-controls";
import { listIds, lists, ObjectList } from "./hud/object-list";
import { ObjectActions, ObjectPanel, ObjectSummary } from "./hud/object-panel";
import { PlanetSelector } from "./hud/planet-selector";
import { getChartedText, RegionPanel } from "./hud/region-panel";
import { ScaleBar } from "./hud/scale-bar";
import { getLayer, getParent, isHome, resolveFocus, type Layer } from "./model/focus";
import { useRecentStore } from "./model/recent-store";
import { navigateToFocus, useFocusId } from "./model/use-focus-id";
import type { CameraHandle } from "./scene/camera-rig";
import { UniverseCanvas } from "./scene/universe-canvas";
import { UniverseStill } from "./scene/universe-still";

export function ExplorerFromUrl() {
  return <Explorer focusId={useFocusId()} />;
}

export function Explorer({ focusId }: { focusId: string | null }) {
  const focus = useMemo(() => resolveFocus(focusId), [focusId]);
  const home = isHome(focus);
  const [homeLayer, setHomeLayer] = useState<Layer>(() => getLayer(focus));
  const layer = home ? homeLayer : getLayer(focus);
  const [gridShown, setGridShown] = useState(true);
  const [resets, setResets] = useState(0);
  const [sheet, setSheet] = useState<"region" | "lists" | null>(null);
  const camera = useRef<CameraHandle>(null);

  const isMobile = useIsMobile();
  const reduced = useReducedMotion();
  const live = useWebGLSupport() && !reduced;
  const labelMode = useSettingsStore((state) => state.labelMode);
  const hudStyle = useHudStyle();
  const updateSettings = useSettingsStore((state) => state.update);
  const visit = useRecentStore((state) => state.visit);

  useEffect(() => {
    if (!home) visit(focus.object.id);
  }, [focus, home, visit]);

  const select = (id: string | null) => {
    const next = resolveFocus(id);
    setSheet(null);
    setHomeLayer(getLayer(next));
    if (next.object.id === focus.object.id) return;
    navigateToFocus(isHome(next) ? null : next.object.id);
  };
  const parent = getParent(focus);
  const goUp = () => {
    if (!home) select(parent.id);
  };
  useHotkey("Escape", goUp);

  const controls: MapControls = {
    live,
    onZoom: (steps) => camera.current?.zoomBy(steps),
    onReset: () => setResets(resets + 1),
    labelled: labelMode === "always",
    onToggleLabels: () =>
      updateSettings({ labelMode: labelMode === "always" ? "hover" : "always" }),
    gridShown,
    onToggleGrid: () => setGridShown(!gridShown),
    layer,
    onLayerChange: (next) => {
      if (!home) navigateToFocus(null);
      setHomeLayer(next);
    },
  };

  const region = focus.level === "region" ? focus.object : undefined;
  const object = focus.level === "region" ? undefined : focus.object;
  const system = focus.level === "system" || focus.level === "world" ? focus.system : undefined;
  const { coordinates } = focus.object;

  return (
    <div style={hudStyle} className="relative isolate h-dvh overflow-hidden bg-scene hud">
      <div className="absolute inset-0 -z-10">
        {live ? (
          <UniverseCanvas
            focus={focus}
            layer={layer}
            labelMode={labelMode}
            showGrid={gridShown}
            resets={resets}
            cameraHandle={camera}
            onSelect={select}
          />
        ) : (
          <UniverseStill
            focus={focus}
            layer={layer}
            labelled={labelMode === "always"}
            onSelect={select}
          />
        )}
      </div>
      <p role="status" className="sr-only">
        {home ? "Universe overview" : `Focused on ${focus.object.name}`}
      </p>

      {/* Top left: where the camera is, and the way back. */}
      <div className="absolute inset-x-4 top-20 flex flex-wrap items-center gap-2 md:top-24 md:right-auto md:left-6">
        {!home && (
          <button
            type="button"
            onClick={goUp}
            aria-keyshortcuts="Escape"
            className="glass relative flex h-9 items-center gap-2 rounded-full px-3.5 type-label-s"
          >
            <ArrowRightIcon size={14} className="rotate-180" />
            <span className="sr-only">Back to </span>
            {parent.label}
            <kbd className="type-data-s text-ink-muted max-md:hidden">ESC</kbd>
          </button>
        )}
        {coordinates && (
          <MetaPill
            tone="new-signal"
            label={home ? "Region" : focus.object.name}
            value={formatCoordinates(coordinates)}
            className={object && "max-md:hidden"}
          />
        )}
      </div>

      <div className="absolute top-37.5 left-6 max-md:hidden">
        <LeftNavigation
          collapsed={object !== undefined}
          atOverview={home && layer === "systems"}
          currentId={focus.object.id}
          onSelect={select}
        />
      </div>

      {region && (
        <GlassPanel className="absolute! top-24 right-6 w-75 p-5 max-md:hidden">
          <RegionPanel galaxy={region} />
        </GlassPanel>
      )}
      {object && !isMobile && (
        <div className="absolute top-23 right-6 bottom-6 flex flex-col max-lg:bottom-28 max-md:hidden">
          <ObjectPanel object={object} onClose={() => select(null)} />
        </div>
      )}

      <div
        className={
          object
            ? "absolute right-105 bottom-6 left-6 space-y-3 max-lg:bottom-28 max-md:hidden"
            : "absolute bottom-6 left-1/2 -translate-x-1/2 max-lg:bottom-28 max-md:hidden"
        }
      >
        {system && (
          <PlanetSelector
            system={system}
            selectedIndex={focus.level === "world" ? focus.world.index : undefined}
            onSelect={select}
          />
        )}
        <BottomControls {...controls} compact={object !== undefined} />
      </div>

      {region && live && (
        <>
          <div className="pointer-events-none absolute bottom-6 left-6 space-y-3 max-xl:hidden">
            <p className="type-data-s text-ink-muted">DRAG orbit · SCROLL zoom · SHIFT+DRAG pan</p>
            <ScaleBar />
          </div>
          {/* Short windows keep the space for the region panel. */}
          <div className="absolute right-6 bottom-6 max-xl:hidden [@media(max-height:779px)]:hidden">
            <Minimap currentId={region.id} onSelect={select} />
          </div>
        </>
      )}

      {/* Phones: controls on the right, layers and a card at the bottom, details in sheets. */}
      {region && <MobileControls {...controls} onOpenLists={() => setSheet("lists")} />}
      {region && (
        <div className="absolute inset-x-2 bottom-24 space-y-3 md:hidden">
          {live && (
            <p className="flex items-center justify-center gap-2 type-data-s text-ink-muted">
              <OrbitIcon size={14} />
              Drag to orbit · pinch to zoom · tap to focus
            </p>
          )}
          <LayerSelector {...controls} className="mx-auto flex w-fit bg-canvas/60" />
          <button
            type="button"
            onClick={() => setSheet("region")}
            className="glass relative block w-full rounded-xl p-4.5 text-left glass-strong"
          >
            <span className="flex items-center gap-3">
              <Image
                src={getEntityArtwork(region.id).src}
                alt=""
                width={44}
                height={44}
                className="size-11 rounded-md object-cover"
              />
              <span className="grow">
                <span className="type-label-l block">{region.name}</span>
                <span className="block type-data-s text-ink-muted">{getChartedText(region)}</span>
              </span>
              <span className="flex size-8.5 items-center justify-center rounded-full bg-ink text-ink-inverse">
                <ArrowRightIcon size={14} className="-rotate-90" />
              </span>
            </span>
            <span className="mt-3.5 block">
              <ProgressBar value={region.exploredPercent} label="Region charted" />
            </span>
          </button>
        </div>
      )}
      {isMobile && (
        <>
          <BottomSheet
            open={sheet === "region" && region !== undefined}
            onOpenChange={(open) => setSheet(open ? "region" : null)}
            title={focus.object.name}
            hideTitle
            initialSnap="full"
          >
            {region && <RegionPanel galaxy={region} />}
          </BottomSheet>
          <BottomSheet
            open={sheet === "lists"}
            onOpenChange={(open) => setSheet(open ? "lists" : null)}
            title="Find an object"
            initialSnap="full"
          >
            <div className="space-y-6">
              {listIds.map((id) => (
                <section key={id} aria-label={lists[id].label}>
                  <h3 className="px-3 pb-1 type-overline text-ink-muted">{lists[id].label}</h3>
                  <ObjectList list={id} currentId={focus.object.id} onSelect={select} />
                </section>
              ))}
            </div>
          </BottomSheet>
          <BottomSheet
            open={object !== undefined && sheet === null}
            onOpenChange={(open) => {
              if (!open) goUp();
            }}
            title={focus.object.name}
            description={focus.object.summary}
            hideTitle
            modal={false}
          >
            {object && (
              <div className="space-y-5">
                {system && (
                  <PlanetSelector
                    system={system}
                    selectedIndex={focus.level === "world" ? focus.world.index : undefined}
                    onSelect={select}
                  />
                )}
                <ObjectSummary object={object} />
                <ObjectActions object={object} />
              </div>
            )}
          </BottomSheet>
        </>
      )}
    </div>
  );
}
