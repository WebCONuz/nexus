import { describe, expect, it } from "vitest";
import { catalog } from "@/entities/catalog";
import {
  defaultQuery,
  getExploreHref,
  getVisible,
  PAGE_SIZE,
  parseQuery,
  queryCatalog,
  type ExploreQuery,
} from "./query";

const ids = (patch: Partial<ExploreQuery>) =>
  queryCatalog({ ...defaultQuery, ...patch }).map(({ id }) => id);

describe("queryCatalog", () => {
  it("returns everything by default", () => {
    expect(ids({})).toEqual(catalog.map(({ id }) => id));
  });

  it("combines filters", () => {
    expect(ids({ kind: "anomaly", galaxy: "umbra" })).toEqual(["the-hollow-eye"]);
    expect(ids({ kind: "planet", status: "explored", sort: "name" })).toEqual([
      "aetherion-prime",
      "halcyon",
      "thalassa-4",
    ]);
  });

  it("finds objects by sector code and reports no match", () => {
    expect(ids({ q: "AE-21" })[0]).toBe("halo-of-sirel");
    expect(ids({ q: "Zephyrion" })).toEqual([]);
  });

  it("sorts by discovery date, with undated objects last both ways", () => {
    expect(ids({ sort: "newest" }).slice(0, 2)).toEqual(["the-vey-shard", "seraph-9"]);
    expect(ids({ sort: "oldest" })[0]).toBe("kepler-vane-array");
    expect(ids({ sort: "newest" }).at(-1)).toBe("corvane");
    expect(ids({ sort: "oldest" }).at(-1)).toBe("corvane");
  });

  it("applies a chosen order to search results too", () => {
    const found = ids({ q: "vey", sort: "name" });
    expect(found.indexOf("monolith-of-vey")).toBeLessThan(found.indexOf("the-vey-shard"));
  });
});

describe("address", () => {
  it("leaves out defaults and survives a round trip", () => {
    expect(getExploreHref(defaultQuery)).toBe("/explore");
    const query: ExploreQuery = {
      q: "deep & cold",
      kind: "planet",
      galaxy: "umbra",
      status: "restricted",
      sort: "newest",
      view: "list",
      page: 2,
      object: "ilos",
    };
    expect(parseQuery(getExploreHref(query).split("?")[1]!)).toEqual(query);
  });

  it("replaces only the values it cannot read", () => {
    expect(parseQuery("?kind=comet&galaxy=umbra&page=-3&sort=")).toEqual({
      ...defaultQuery,
      galaxy: "umbra",
    });
  });
});

describe("getVisible", () => {
  const results = Array.from({ length: PAGE_SIZE * 2 + 1 }, (_, index) => index);

  it("shows one page, or all pages up to it", () => {
    expect(getVisible(results, 2, false).visible[0]).toBe(PAGE_SIZE);
    expect(getVisible(results, 2, true).visible).toHaveLength(PAGE_SIZE * 2);
  });

  it("stops at the last page", () => {
    expect(getVisible(results, 99, false)).toMatchObject({ page: 3, pageCount: 3 });
    expect(getVisible([], 4, false)).toEqual({ page: 1, pageCount: 1, visible: [] });
  });
});
