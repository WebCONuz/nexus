import { createJSONStorage, type StateStorage } from "zustand/middleware";

const serverStorage: StateStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

/**
 * localStorage in the browser, a no-op on the server. The explicit check matters: recent Node
 * versions expose a global `localStorage` that is unusable without a CLI flag.
 */
export const browserStorage = <T>() =>
  createJSONStorage<T>(() => (typeof window === "undefined" ? serverStorage : window.localStorage));
