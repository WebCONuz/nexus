import { beforeEach, describe, expect, it } from "vitest";
import { useDiscoveriesStore } from "./store";

const KEY = "nexus.discoveries";

describe("discoveries store", () => {
  beforeEach(() => useDiscoveriesStore.setState({ saved: [], favouriteIds: [] }));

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

  it("falls back to an empty archive when storage is corrupted", async () => {
    localStorage.setItem(KEY, JSON.stringify({ version: 1, state: { saved: "everything" } }));
    await useDiscoveriesStore.persist.rehydrate();
    expect(useDiscoveriesStore.getState().saved).toEqual([]);
  });
});
