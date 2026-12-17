"use client";

import { createContext, use, useMemo, useState, type ReactNode } from "react";
import { getWorlds, type StarSystem, type World } from "@/entities/star-system";
import { useHotkey } from "@/shared/hooks";

interface SystemSelectionValue {
  system: StarSystem;
  worlds: readonly World[];
  /** Missing while the whole system is in view. */
  selected: World | undefined;
  /** `undefined` goes back to the whole system. */
  select: (index: number | undefined) => void;
}

const SystemSelectionContext = createContext<SystemSelectionValue | null>(null);

export function useSystemSelection() {
  const value = use(SystemSelectionContext);
  if (!value) throw new Error("useSystemSelection needs a SystemSelection around it");
  return value;
}

/** Connects the orbits with the selector and the panel in front of them. */
export function SystemSelection({ system, children }: { system: StarSystem; children: ReactNode }) {
  const worlds = useMemo(() => getWorlds(system), [system]);
  const [index, select] = useState<number>();
  const value = useMemo(
    () => ({ system, worlds, selected: worlds.find((world) => world.index === index), select }),
    [system, worlds, index],
  );
  return (
    <SystemSelectionContext value={value}>
      {value.selected && <EscapeToSystem />}
      {children}
    </SystemSelectionContext>
  );
}

/** Mounted only while a world is selected, so Escape keeps its meaning at all other times. */
function EscapeToSystem() {
  const { select } = useSystemSelection();
  useHotkey("Escape", () => select(undefined));
  return null;
}
