"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";
import { create } from "zustand";
import { BookmarkIcon, type Icon } from "@/shared/icons";
import { springs } from "@/shared/motion/presets";

const DURATION_MS = 4000;

export interface ToastOptions {
  title: string;
  description?: string;
  icon?: Icon;
  action?: { label: string; href: string };
}

interface ToastState {
  current: (ToastOptions & { id: number }) | null;
  show: (options: ToastOptions) => void;
  dismiss: (id: number) => void;
}

let nextId = 0;

/** One toast at a time: a new message replaces the previous one, as in the design. */
export const useToastStore = create<ToastState>()((set) => ({
  current: null,
  show: (options) => set({ current: { ...options, id: ++nextId } }),
  dismiss: (id) => set((state) => (state.current?.id === id ? { current: null } : state)),
}));

export const toast = (options: ToastOptions) => useToastStore.getState().show(options);

export function Toaster() {
  const current = useToastStore((state) => state.current);
  const dismiss = useToastStore((state) => state.dismiss);

  useEffect(() => {
    if (!current) return;
    const timer = window.setTimeout(() => dismiss(current.id), DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [current, dismiss]);

  const IconComponent = current?.icon ?? BookmarkIcon;

  return (
    // The live region stays mounted, so screen readers announce the content that appears in it.
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-28 z-70 flex justify-center px-4 md:bottom-8"
    >
      <AnimatePresence mode="wait">
        {current && (
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={springs.panel}
            className="glass pointer-events-auto relative flex items-center gap-3 rounded-lg py-3 pr-5 pl-4 glass-strong"
          >
            <motion.span
              initial={{ scale: 0.4, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={springs.pop}
              className="flex size-8 items-center justify-center rounded-full bg-signal/16 text-signal"
            >
              <IconComponent />
            </motion.span>
            <span>
              <span className="block type-label-s">{current.title}</span>
              {current.description && (
                <span className="block type-label-s text-ink-muted">{current.description}</span>
              )}
            </span>
            {current.action && (
              <Link
                href={current.action.href}
                onClick={() => dismiss(current.id)}
                className="ml-2 type-label-s text-signal"
              >
                {current.action.label}
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
