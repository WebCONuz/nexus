import { describe, expect, it } from "vitest";
import { catalog } from "@/entities/catalog";
import { defaultQuery, queryCatalog } from "./query";

const ids = (patch: Partial<typeof defaultQuery>) =>
  queryCatalog({ ...defaultQuery, ...patch }).map(({ id }) => id);

describe("queryCatalog", () => {
  it("returns everything by default", () => {
    expect(ids({})).toHaveLength(catalog.length);
  });

  it("combines filters", () => {
    expect(ids({ kind: "anomaly", galaxyId: "umbra" })).toEqual(["the-hollow-eye"]);
    expect(ids({ kind: "planet", status: "explored", sort: "name" })).toEqual([
      "aetherion-prime",
      "halcyon",
      "thalassa-4",
    ]);
  });

  it("finds objects by sector code and reports no match", () => {
    expect(ids({ search: "AE-21" })[0]).toBe("halo-of-sirel");
    expect(ids({ search: "Zephyrion" })).toEqual([]);
  });
});
