import { create } from "zustand";

interface HyperspaceState {
  /** Where the running jump leads. `null` when there is none. */
  destination: string | null;
  jump: (href: string) => void;
  arrive: () => void;
}

export const useHyperspaceStore = create<HyperspaceState>()((set) => ({
  destination: null,
  // A second click during a jump changes nothing.
  jump: (href) => set((state) => (state.destination ? state : { destination: href })),
  arrive: () => set({ destination: null }),
}));
