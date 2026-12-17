import { beforeEach, describe, expect, it } from "vitest";
import { getNextKind, searchRecords, suggestedRecords } from "./search";
import { useCommandPaletteStore } from "./store";

describe("searchRecords", () => {
  it.each([
    ["sagitarius", "sagittarius-a"],
    ["M31", "andromeda"],
    ["earth", "yer"],
    ["ulug'bek", "mirzo-ulugbek"],
    ["katta portlash", "katta-portlash"],
  ])("finds %s", (query, id) => {
    expect(searchRecords(query).records[0]?.id).toBe(id);
  });

  it("returns nothing for an unknown name", () => {
    expect(searchRecords("zefirion")).toEqual({ kinds: [], records: [] });
  });

  it("narrows the results to one kind, and goes round all of them", () => {
    expect(searchRecords("galaktika").kinds).toContain("galaxy");
    const { records } = searchRecords("galaktika", "galaxy");
    expect(new Set(records.map(({ kind }) => kind))).toEqual(new Set(["galaxy"]));
    expect(getNextKind(["galaxy", "nebula"], undefined, 1)).toBe("galaxy");
    expect(getNextKind(["galaxy", "nebula"], "nebula", 1)).toBeUndefined();
    expect(getNextKind(["galaxy", "nebula"], undefined, -1)).toBe("nebula");
  });

  it("has a record for every suggestion", () => {
    expect(suggestedRecords).toHaveLength(3);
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
