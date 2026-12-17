import { describe, expect, it } from "vitest";
import { listedObjects } from "@/entities/catalog";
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
  it("lists the selection of the design by default", () => {
    expect(ids({})).toEqual(listedObjects.map(({ id }) => id));
  });

  it("combines filters", () => {
    expect(ids({ kind: "anomaly", galaxy: "somon-yoli" })).toEqual(["sagittarius-a"]);
    expect(ids({ kind: "planet", status: "visited", sort: "name" })).toEqual([
      "neptun",
      "venera",
      "yer",
    ]);
  });

  it.each([
    ["M31", "andromeda"],
    ["m42", "orion-tumanligi"],
    ["NGC 3132", "janubiy-halqa"],
    ["oumuamua", "oumuamua"],
    ["gildirak", "gildirak-galaktikasi"],
    ["G'ildirak", "gildirak-galaktikasi"],
    ["Cartwheel Galaxy", "gildirak-galaktikasi"],
  ])("finds %s", (q, id) => {
    expect(ids({ q })[0]).toBe(id);
  });

  it("reports no match", () => {
    expect(ids({ q: "Zefirion" })).toEqual([]);
  });

  it("sorts by distance, with unknown ones last both ways", () => {
    expect(ids({ sort: "nearest" }).slice(0, 3)).toEqual(["somon-yoli", "jeyms-uebb", "venera"]);
    expect(ids({ sort: "farthest" }).slice(0, 2)).toEqual(["uzoq-koinot", "gildirak-galaktikasi"]);
    const unknown = ["oumuamua", "wasp-19b"];
    expect(ids({ sort: "nearest" }).slice(-2)).toEqual(unknown);
    expect(ids({ sort: "farthest" }).slice(-2)).toEqual(unknown);
  });

  it("applies a chosen order to search results too", () => {
    const found = ids({ q: "tumanlik", sort: "name" });
    expect(found.indexOf("janubiy-halqa")).toBeLessThan(found.indexOf("orion-tumanligi"));
  });
});

describe("address", () => {
  it("leaves out defaults and survives a round trip", () => {
    expect(getExploreHref(defaultQuery)).toBe("/explore");
    const query: ExploreQuery = {
      q: "deep & cold",
      kind: "planet",
      galaxy: "andromeda",
      status: "disputed",
      sort: "nearest",
      view: "list",
      page: 2,
      object: "oy",
    };
    expect(parseQuery(getExploreHref(query).split("?")[1]!)).toEqual(query);
  });

  it("replaces only the values it cannot read", () => {
    expect(parseQuery("?kind=comet&galaxy=messier-87&page=-3&sort=")).toEqual({
      ...defaultQuery,
      galaxy: "messier-87",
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
