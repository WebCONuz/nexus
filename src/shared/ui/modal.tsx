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

export interface ModalProps extends OverlayProps {
  children: ReactNode;
  /** `top` suits search and short forms, `center` suits content to read. */
  placement?: "top" | "center";
  /** Close button over the content. For modals whose title is hidden. */
  floatingClose?: boolean;
  className?: string;
}

export function Modal({
  open,
  onOpenChange,
  title,
  description,
  hideTitle = false,
  children,
  placement = "top",
  floatingClose = false,
  className,
}: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Scrim />
            <div
              className={cn(
                "pointer-events-none fixed inset-0 z-50 flex justify-center px-4",
                placement === "center" ? "items-center py-6" : "items-start pt-[12vh]",
              )}
            >
              <Dialog.Content
                asChild
                forceMount
                {...(description ? {} : { "aria-describedby": undefined })}
              >
                <motion.div
                  initial={
                    placement === "center"
                      ? { opacity: 0, scale: 0.94 }
                      : { opacity: 0, y: 12, scale: 0.98 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={transitions.panel}
                  className={cn(
                    "pointer-events-auto relative flex max-h-[76vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-line bg-panel shadow-overlay",
                    className,
                  )}
                >
                  <div
                    className={cn(
                      hideTitle ? "sr-only" : "flex items-center justify-between p-6 pb-0",
                    )}
                  >
                    <Dialog.Title className="type-h4">{title}</Dialog.Title>
                    {!hideTitle && (
                      <Dialog.Close asChild>
                        <IconButton
                          icon={CloseIcon}
                          label={messages.common.close}
                          variant="ghost"
                          size="sm"
                        />
                      </Dialog.Close>
                    )}
                  </div>
                  {description && (
                    <Dialog.Description
                      className={cn(
                        hideTitle ? "sr-only" : "px-6 pt-1 text-ink-secondary type-body-s",
                      )}
                    >
                      {description}
                    </Dialog.Description>
                  )}
                  {floatingClose && (
                    <Dialog.Close asChild>
                      <IconButton
                        icon={CloseIcon}
                        label={messages.common.close}
                        size="sm"
                        className="absolute top-5 right-5 z-10"
                      />
                    </Dialog.Close>
                  )}
                  {children}
                </motion.div>
              </Dialog.Content>
            </div>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
