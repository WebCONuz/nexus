"use client";

import { useEffect, useEffectEvent } from "react";

interface HotkeyOptions {
  /** Require ⌘ on macOS or Ctrl elsewhere. */
  mod?: boolean;
}

export function useHotkey(key: string, handler: () => void, { mod = false }: HotkeyOptions = {}) {
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    // A dialog or menu has already answered this key.
    if (event.defaultPrevented) return;
    if (event.key.toLowerCase() !== key.toLowerCase()) return;
    if (mod !== (event.metaKey || event.ctrlKey)) return;
    event.preventDefault();
    handler();
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);
}
