"use client";

import { AnimatePresence, motion } from "motion/react";
import { Dialog } from "radix-ui";
import type { ReactNode } from "react";
import { messages } from "@/shared/i18n";
import { CloseIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { transitions } from "@/shared/motion/presets";
import { IconButton } from "./icon-button";
import { Scrim, type OverlayProps } from "./overlay";

export interface DrawerProps extends OverlayProps {
  children: ReactNode;
  footer?: ReactNode;
}

/** Right-hand panel for desktop. Pair it with BottomSheet on mobile. */
export function Drawer({
  open,
  onOpenChange,
  title,
  description,
  hideTitle = false,
  children,
  footer,
}: DrawerProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Scrim />
            <Dialog.Content
              asChild
              forceMount
              {...(description ? {} : { "aria-describedby": undefined })}
            >
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={transitions.panel}
                className="fixed inset-y-0 right-0 z-50 flex w-full max-w-130 flex-col border-l border-line bg-panel shadow-overlay"
              >
                <Dialog.Title className={cn(hideTitle ? "sr-only" : "p-8 pb-0 type-h4")}>
                  {title}
                </Dialog.Title>
                {description && (
                  <Dialog.Description className="sr-only">{description}</Dialog.Description>
                )}
                <Dialog.Close asChild>
                  <IconButton
                    icon={CloseIcon}
                    label={messages.common.close}
                    size="sm"
                    className="absolute top-6 right-6 z-10"
                  />
                </Dialog.Close>
                <div className="grow overflow-y-auto" data-lenis-prevent>
                  {children}
                </div>
                {footer && <div className="border-t border-line-subtle p-8">{footer}</div>}
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
