import { beforeEach, describe, expect, it } from "vitest";
import { emptyArchive, useDiscoveriesStore } from "./store";

const KEY = "nexus.discoveries";

describe("discoveries store", () => {
  beforeEach(() => useDiscoveriesStore.setState(emptyArchive));

  it("saves newest first and removes on the second toggle", () => {
    const { toggleSaved } = useDiscoveriesStore.getState();
    expect(toggleSaved("mars")).toBe(true);
    expect(toggleSaved("saturn")).toBe(true);
    expect(useDiscoveriesStore.getState().saved.map(({ id }) => id)).toEqual(["saturn", "mars"]);
    expect(toggleSaved("mars")).toBe(false);
    expect(useDiscoveriesStore.getState().saved.map(({ id }) => id)).toEqual(["saturn"]);
  });

  it("keeps favourites independent of saved objects and restores both", async () => {
    const { toggleFavourite, toggleSaved } = useDiscoveriesStore.getState();
    toggleFavourite("messier-87");
    toggleSaved("mars");
    const stored = localStorage.getItem(KEY) ?? "";
    useDiscoveriesStore.setState({ saved: [], favouriteIds: [] });
    localStorage.setItem(KEY, stored);
    await useDiscoveriesStore.persist.rehydrate();
    const { saved, favouriteIds } = useDiscoveriesStore.getState();
    expect(favouriteIds).toEqual(["messier-87"]);
    expect(saved).toMatchObject([{ id: "mars" }]);
  });

  it("logs each action once, newest first, and forgets what is undone", () => {
    const { recordVisit, toggleSaved, toggleFavourite } = useDiscoveriesStore.getState();
    const getLog = () => useDiscoveriesStore.getState().log.map(({ action, id }) => [action, id]);
    recordVisit("mars");
    recordVisit("katta-portlash");
    recordVisit("mars");
    toggleSaved("mars");
    toggleFavourite("mars");
    expect(getLog()).toEqual([
      ["favourited", "mars"],
      ["saved", "mars"],
      ["visited", "katta-portlash"],
      ["visited", "mars"],
    ]);
    toggleSaved("mars");
    expect(getLog()).toEqual([
      ["favourited", "mars"],
      ["visited", "katta-portlash"],
      ["visited", "mars"],
    ]);
  });

  it("counts every opened page, and remembers the first signal", () => {
    const { recordVisit, markSignalRead } = useDiscoveriesStore.getState();
    recordVisit("yer");
    recordVisit("yer");
    markSignalRead();
    const { viewCount, signalRead, log } = useDiscoveriesStore.getState();
    expect([viewCount, signalRead, log.length]).toEqual([2, true, 1]);
  });

  it("starts over from an archive of the first edition", async () => {
    const state = { saved: [{ id: "old-world", savedAt: 5 }], favouriteIds: [], log: [] };
    localStorage.setItem(KEY, JSON.stringify({ version: 1, state }));
    await useDiscoveriesStore.persist.rehydrate();
    expect(useDiscoveriesStore.getState().saved).toEqual([]);
  });

  it("falls back to an empty archive when storage is corrupted", async () => {
    localStorage.setItem(KEY, JSON.stringify({ version: 2, state: { saved: "everything" } }));
    await useDiscoveriesStore.persist.rehydrate();
    expect(useDiscoveriesStore.getState().saved).toEqual([]);
  });
});
