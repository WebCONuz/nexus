"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { transitions } from "@/shared/motion";
import { useSystemSelection } from "./system-selection";
import { WorldDetails } from "./world-details";

/** The system's own facts, replaced by those of a world while one is selected. */
export function SystemPanel({ children }: { children: ReactNode }) {
  const { system, selected } = useSystemSelection();
  return (
    <div aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={selected?.index ?? "system"}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, transition: transitions.fast }}
          transition={transitions.panel}
        >
          {selected ? <WorldDetails system={system} world={selected} /> : children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
