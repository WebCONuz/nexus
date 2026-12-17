"use client";

import { messages } from "@/shared/i18n";
import {
  FullscreenIcon,
  GridIcon,
  ResetIcon,
  TagIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { GlassPanel, IconButton, SegmentedControl } from "@/shared/ui";
import { layers, type Layer } from "../model/focus";

const texts = messages.universe;
const layerOptions = layers.map((value) => ({ value, label: texts.layers[value] }));

export interface MapControls {
  /** False for the still map, which has no camera. */
  live: boolean;
  onZoom: (steps: number) => void;
  onReset: () => void;
  labelled: boolean;
  onToggleLabels: () => void;
  gridShown: boolean;
  onToggleGrid: () => void;
  layer: Layer;
  onLayerChange: (layer: Layer) => void;
}

const toggleFullscreen = () => {
  // Either call rejects when the browser refuses. The map simply stays as it is.
  const request = document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
  request.catch(() => undefined);
};

export function LayerSelector({
  layer,
  onLayerChange,
  className,
}: Pick<MapControls, "layer" | "onLayerChange"> & { className?: string }) {
  return (
    <SegmentedControl<Layer>
      label={texts.layers.label}
      options={layerOptions}
      value={layer}
      onValueChange={onLayerChange}
      className={className}
    />
  );
}

export function BottomControls({ compact, ...controls }: MapControls & { compact: boolean }) {
  const { live, onZoom, onReset, labelled, onToggleLabels, gridShown, onToggleGrid } = controls;
  return (
    <GlassPanel
      radius="full"
      role="group"
      aria-label={texts.controls.label}
      className="flex w-fit items-center gap-1.5 p-1.5"
    >
      <div className="flex gap-0.5">
        <IconButton
          variant="ghost"
          size="sm"
          icon={ZoomInIcon}
          label={texts.controls.zoomIn}
          disabled={!live}
          onClick={() => onZoom(1)}
        />
        <IconButton
          variant="ghost"
          size="sm"
          icon={ZoomOutIcon}
          label={texts.controls.zoomOut}
          disabled={!live}
          onClick={() => onZoom(-1)}
        />
        <IconButton
          variant="ghost"
          size="sm"
          icon={ResetIcon}
          label={texts.controls.reset}
          disabled={!live}
          onClick={onReset}
        />
      </div>
      <span aria-hidden className="h-6 w-px bg-line" />
      <div className="flex gap-0.5">
        <IconButton
          variant="ghost"
          size="sm"
          icon={TagIcon}
          label={texts.controls.labels}
          active={labelled}
          onClick={onToggleLabels}
        />
        <IconButton
          variant="ghost"
          size="sm"
          icon={GridIcon}
          label={texts.controls.grid}
          disabled={!live}
          active={gridShown}
          onClick={onToggleGrid}
        />
        <IconButton
          variant="ghost"
          size="sm"
          icon={FullscreenIcon}
          label={texts.controls.fullscreen}
          onClick={toggleFullscreen}
        />
      </div>
      <span aria-hidden className={cn("h-6 w-px bg-line", compact && "max-xl:hidden")} />
      <LayerSelector {...controls} className={cn("border-0", compact && "max-xl:hidden")} />
    </GlassPanel>
  );
}
