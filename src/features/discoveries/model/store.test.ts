import { beforeEach, describe, expect, it } from "vitest";
import { useDiscoveriesStore } from "./store";

const KEY = "nexus.discoveries";

describe("discoveries store", () => {
  beforeEach(() => useDiscoveriesStore.setState({ saved: [], favouriteIds: [], log: [] }));

  it("saves newest first and removes on the second toggle", () => {
    const { toggleSaved } = useDiscoveriesStore.getState();
    expect(toggleSaved("ilos")).toBe(true);
    expect(toggleSaved("halcyon")).toBe(true);
    expect(useDiscoveriesStore.getState().saved.map(({ id }) => id)).toEqual(["halcyon", "ilos"]);
    expect(toggleSaved("ilos")).toBe(false);
    expect(useDiscoveriesStore.getState().saved.map(({ id }) => id)).toEqual(["halcyon"]);
  });

  it("keeps favourites independent of saved objects and restores both", async () => {
    const { toggleFavourite, toggleSaved } = useDiscoveriesStore.getState();
    toggleFavourite("umbra");
    toggleSaved("ilos");
    const stored = localStorage.getItem(KEY) ?? "";
    useDiscoveriesStore.setState({ saved: [], favouriteIds: [] });
    localStorage.setItem(KEY, stored);
    await useDiscoveriesStore.persist.rehydrate();
    const { saved, favouriteIds } = useDiscoveriesStore.getState();
    expect(favouriteIds).toEqual(["umbra"]);
    expect(saved).toMatchObject([{ id: "ilos" }]);
  });

  it("logs each action once, newest first, and forgets what is undone", () => {
    const { recordVisit, toggleSaved, toggleFavourite } = useDiscoveriesStore.getState();
    const getLog = () => useDiscoveriesStore.getState().log.map(({ action, id }) => [action, id]);
    recordVisit("ilos");
    recordVisit("the-quiet");
    recordVisit("ilos");
    toggleSaved("ilos");
    toggleFavourite("ilos");
    expect(getLog()).toEqual([
      ["favourited", "ilos"],
      ["saved", "ilos"],
      ["visited", "the-quiet"],
      ["visited", "ilos"],
    ]);
    toggleSaved("ilos");
    expect(getLog()).toEqual([
      ["favourited", "ilos"],
      ["visited", "the-quiet"],
      ["visited", "ilos"],
    ]);
  });

  it("builds the log of an older archive from its saved objects", async () => {
    const state = { saved: [{ id: "ilos", savedAt: 5 }], favouriteIds: ["umbra"] };
    localStorage.setItem(KEY, JSON.stringify({ version: 1, state }));
    await useDiscoveriesStore.persist.rehydrate();
    const { log, favouriteIds } = useDiscoveriesStore.getState();
    expect(log).toEqual([{ action: "saved", id: "ilos", at: 5 }]);
    expect(favouriteIds).toEqual(["umbra"]);
  });

  it("falls back to an empty archive when storage is corrupted", async () => {
    localStorage.setItem(KEY, JSON.stringify({ version: 1, state: { saved: "everything" } }));
    await useDiscoveriesStore.persist.rehydrate();
    expect(useDiscoveriesStore.getState().saved).toEqual([]);
  });
});
