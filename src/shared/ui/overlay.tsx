"use client";

import { motion } from "motion/react";
import { Dialog } from "radix-ui";
import { transitions } from "@/shared/motion/presets";

/** Scrim shared by Modal, Drawer and BottomSheet. */
export function Scrim() {
  return (
    <Dialog.Overlay asChild forceMount>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={transitions.base}
        className="fixed inset-0 z-50 bg-scene/70 backdrop-blur-sm"
      />
    </Dialog.Overlay>
  );
}

export interface OverlayProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** Read by screen readers after the title. */
  description?: string;
  /** Keep the title for assistive tech only, when the content has its own heading. */
  hideTitle?: boolean;
}
