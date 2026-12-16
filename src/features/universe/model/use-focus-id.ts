"use client";

import { useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import { routes } from "@/shared/config/routes";

const listeners = new Set<() => void>();

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("popstate", onChange);
  };
};
const read = () => new URLSearchParams(window.location.search).get("focus");

/**
 * The focused object lives in the URL, so it can be shared and the back button works. It is read
 * from the address itself: Next updates search params as a low-priority transition, which a busy
 * scene can hold back for seconds.
 */
export function useFocusId(): string | null {
  // Renders again after navigation from outside, such as a link or the command palette.
  useSearchParams();
  return useSyncExternalStore(subscribe, read, () => null);
}

/** `null` leads to the overview. */
export function navigateToFocus(id: string | null): void {
  window.history.pushState(null, "", id ? routes.universeFocus(id) : routes.universe);
  listeners.forEach((notify) => notify());
}
