"use client";

import { messages } from "@/shared/i18n";
import { ListIcon, PlusIcon, ResetIcon, TagIcon, ZoomOutIcon } from "@/shared/icons";
import { GlassPanel, IconButton } from "@/shared/ui";
import type { MapControls } from "./bottom-controls";

const texts = messages.universe;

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
      aria-label={texts.controls.label}
      className="absolute! top-34 right-3 flex flex-col gap-0.5 p-1 md:hidden"
    >
      <IconButton variant="ghost" icon={ListIcon} label={texts.findObject} onClick={onOpenLists} />
      {live && (
        <>
          <IconButton
            variant="ghost"
            icon={PlusIcon}
            label={texts.controls.zoomIn}
            onClick={() => onZoom(1)}
          />
          <IconButton
            variant="ghost"
            icon={ZoomOutIcon}
            label={texts.controls.zoomOut}
            onClick={() => onZoom(-1)}
          />
          <IconButton
            variant="ghost"
            icon={ResetIcon}
            label={texts.controls.reset}
            onClick={onReset}
          />
        </>
      )}
      <IconButton
        variant="ghost"
        icon={TagIcon}
        label={texts.controls.labels}
        active={labelled}
        onClick={onToggleLabels}
      />
    </GlassPanel>
  );
}
