"use client";

import { AnimatePresence, motion, useDragControls, type PanInfo } from "motion/react";
import { Dialog } from "radix-ui";
import { useState, type ReactNode } from "react";
import { messages } from "@/shared/i18n";
import { springs } from "@/shared/motion/presets";
import { Scrim, type OverlayProps } from "./overlay";
import { getSnapTarget, snapHeights, type SnapPoint } from "./bottom-sheet-snap";

export interface BottomSheetProps extends OverlayProps {
  initialSnap?: SnapPoint;
  /** `false` leaves the page behind the sheet visible and usable. */
  modal?: boolean;
  children: ReactNode;
}

/** Mobile counterpart of Drawer. Drag the handle between peek, half and full, or down to close. */
export function BottomSheet({ open, onOpenChange, modal = true, ...props }: BottomSheetProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange} modal={modal}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            {modal && <Scrim />}
            <SheetPanel modal={modal} onClose={() => onOpenChange(false)} {...props} />
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

/** Mounted only while open, so every opening starts from `initialSnap`. */
function SheetPanel({
  title,
  description,
  hideTitle = false,
  initialSnap = "half",
  modal,
  onClose,
  children,
}: Omit<BottomSheetProps, "open" | "onOpenChange"> & { onClose: () => void }) {
  const [snap, setSnap] = useState<SnapPoint>(initialSnap);
  const dragControls = useDragControls();

  const onDragEnd = (_event: unknown, { offset, velocity }: PanInfo) => {
    const target = getSnapTarget({
      from: snap,
      offset: offset.y,
      velocity: velocity.y,
      viewportHeight: window.innerHeight,
    });
    if (target === "closed") onClose();
    else setSnap(target);
  };

  return (
    <Dialog.Content
      asChild
      forceMount
      onInteractOutside={(event) => {
        if (!modal) event.preventDefault();
      }}
      {...(description ? {} : { "aria-describedby": undefined })}
    >
      <motion.div
        drag="y"
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0.1, bottom: 0.8 }}
        onDragEnd={onDragEnd}
        initial={{ y: "100%", height: `${snapHeights[initialSnap]}dvh` }}
        animate={{ y: 0, height: `${snapHeights[snap]}dvh` }}
        exit={{ y: "100%" }}
        transition={springs.panel}
        className="fixed inset-x-0 bottom-0 z-50 flex flex-col rounded-t-[32px] border-t border-line bg-panel shadow-overlay"
      >
        <button
          type="button"
          aria-label={snap === "full" ? messages.common.collapsePanel : messages.common.expandPanel}
          onPointerDown={(event) => dragControls.start(event)}
          onClick={() => setSnap(snap === "full" ? "half" : "full")}
          className="group flex h-8 w-full shrink-0 touch-none items-center justify-center outline-none"
        >
          <span className="h-1 w-9 rounded-full bg-ink/30 group-focus-visible:bg-signal" />
        </button>
        <Dialog.Title className={hideTitle ? "sr-only" : "px-6 pb-4 type-h4"}>{title}</Dialog.Title>
        {description && <Dialog.Description className="sr-only">{description}</Dialog.Description>}
        <div className="grow overflow-y-auto px-6 pb-10" data-lenis-prevent>
          {children}
        </div>
      </motion.div>
    </Dialog.Content>
  );
}
