import { beforeEach, describe, expect, it } from "vitest";
import { searchRecords } from "./search";
import { useCommandPaletteStore } from "./store";

describe("searchRecords", () => {
  it.each([
    ["aetherion prime", "aetherion-prime"],
    ["holow eye", "the-hollow-eye"],
    ["lyra", "lyra-vane"],
    ["the quiet", "the-quiet"],
    ["monolith", "monolith-of-vey"],
  ])("finds %s", (query, id) => {
    expect(searchRecords(query)[0]?.id).toBe(id);
  });

  it("returns nothing for an unknown name", () => {
    expect(searchRecords("zephyrion")).toEqual([]);
  });
});

describe("recent destinations", () => {
  beforeEach(() => useCommandPaletteStore.setState({ recentIds: [] }));

  it("moves a repeated destination to the top and keeps five", () => {
    const { addRecent } = useCommandPaletteStore.getState();
    for (const id of ["a", "b", "c", "d", "e", "f", "c"]) addRecent(id);
    expect(useCommandPaletteStore.getState().recentIds).toEqual(["c", "f", "e", "d", "b"]);
  });
});
