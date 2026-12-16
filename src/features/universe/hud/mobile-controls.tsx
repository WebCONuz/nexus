"use client";

import { ListIcon, PlusIcon, ResetIcon, TagIcon, ZoomOutIcon } from "@/shared/icons";
import { GlassPanel, IconButton } from "@/shared/ui";
import type { MapControls } from "./bottom-controls";

type MobileControlsProps = MapControls & { onOpenLists: () => void };

/** Thumb-sized map controls on the right edge of a phone. */
export function MobileControls({
  live,
  onZoom,
  onReset,
  labelled,
  onToggleLabels,
  onOpenLists,
}: MobileControlsProps) {
  return (
    <GlassPanel
      radius="full"
      role="group"
      aria-label="Map controls"
      className="absolute! top-34 right-3 flex flex-col gap-0.5 p-1 md:hidden"
    >
      <IconButton variant="ghost" icon={ListIcon} label="Find an object" onClick={onOpenLists} />
      {live && (
        <>
          <IconButton variant="ghost" icon={PlusIcon} label="Zoom in" onClick={() => onZoom(1)} />
          <IconButton
            variant="ghost"
            icon={ZoomOutIcon}
            label="Zoom out"
            onClick={() => onZoom(-1)}
          />
          <IconButton variant="ghost" icon={ResetIcon} label="Reset camera" onClick={onReset} />
        </>
      )}
      <IconButton
        variant="ghost"
        icon={TagIcon}
        label="Labels"
        active={labelled}
        onClick={onToggleLabels}
      />
    </GlassPanel>
  );
}
