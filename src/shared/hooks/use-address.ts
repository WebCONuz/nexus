"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("popstate", onChange);
  };
};
const notify = () => listeners.forEach((listener) => listener());
const read = () => window.location.search;

/**
 * The query string, for state that lives in the URL. It is read from the address itself: Next
 * updates search params as a low-priority transition, too late for a text field or a busy scene.
 * Needs a Suspense boundary, like `useSearchParams`.
 */
export function useAddressSearch(): string {
  // Links and the command palette go through Next, which writes the address after it has rendered.
  const params = useSearchParams();
  useEffect(notify, [params]);
  return useSyncExternalStore(subscribe, read, () => "");
}

/** Changes the address within the current page. Nothing is fetched and the scroll position stays. */
export function changeAddress(href: string, { replace = false } = {}): void {
  if (replace) window.history.replaceState(null, "", href);
  else window.history.pushState(null, "", href);
  notify();
}
