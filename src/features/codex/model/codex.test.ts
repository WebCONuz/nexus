import { describe, expect, it } from "vitest";
import { codexCategories, codexEntries } from "@/entities/codex-entry";
import { getGraphNode, graphEdges, graphNodes } from "./graph";
import { defaultQuery, getCodexHref, parseQuery, queryEntries, type CodexQuery } from "./query";
import { boxes, settled, stepBodies, type BoxName } from "./simulation";

const ids = (patch: Partial<CodexQuery>) =>
  queryEntries({ ...defaultQuery, ...patch }).map(({ id }) => id);

describe("queryEntries", () => {
  it("starts with the latest entry", () => {
    expect(ids({})).toHaveLength(codexEntries.length);
    expect(ids({})[0]).toBe("the-aether");
    expect(ids({}).at(-1)).toBe("nx-0001-signal");
  });

  it("has an open entry in every category", () => {
    for (const { id } of codexCategories) expect(ids({ category: id })).not.toEqual([]);
  });

  it("sorts by views, with uncounted entries last", () => {
    expect(ids({ sort: "viewed" }).slice(0, 3)).toEqual([
      "nx-0001-signal",
      "the-quiet",
      "beacon-network",
    ]);
  });

  it("finds entries by title and by what they are connected to", () => {
    expect(ids({ q: "lensing" })).toEqual(["lensing-navigation"]);
    expect(ids({ q: "Wheel of Oran" })).toContain("the-veloris-collision");
    expect(ids({ q: "Zephyrion" })).toEqual([]);
  });
});

describe("address", () => {
  it("survives a round trip and drops what it cannot read", () => {
    expect(getCodexHref(defaultQuery)).toBe("/codex");
    const query: CodexQuery = { q: "a & b", category: "event", sort: "title", node: "ilos" };
    expect(parseQuery(getCodexHref(query).split("?")[1]!)).toEqual(query);
    expect(parseQuery("?node=zephyrion&sort=best&category=event")).toEqual({
      ...defaultQuery,
      category: "event",
    });
  });
});

describe("graph", () => {
  it("holds every entry, and every connection once", () => {
    for (const { id } of codexEntries) expect(getGraphNode(id).neighbourIds).not.toEqual([]);
    const degrees = graphNodes.reduce((sum, { neighbourIds }) => sum + neighbourIds.length, 0);
    expect(graphEdges).toHaveLength(degrees / 2);
  });

  it.each<BoxName>(["wide", "tall"])("keeps the nodes of the %s layout apart", (name) => {
    const { width, height } = boxes[name];
    for (const [index, a] of settled[name].entries()) {
      expect(a.x > 0 && a.x < width && a.y > 0 && a.y < height).toBe(true);
      for (const b of settled[name].slice(index + 1)) {
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(30);
      }
    }
  });

  it("pulls the neighbours of a held node along", () => {
    const bodies = settled.wide.map((body) => ({ ...body }));
    const index = graphNodes.findIndex(({ id }) => id === "umbra");
    const follower = graphNodes.findIndex(({ id }) => id === "cinder-reach");
    Object.assign(bodies[index]!, { x: 500, y: 310, held: true });
    const distance = () =>
      Math.hypot(bodies[follower]!.x - bodies[index]!.x, bodies[follower]!.y - bodies[index]!.y);
    const before = distance();
    for (let step = 0; step < 60; step++) stepBodies(bodies, boxes.wide, 0.6);
    expect(distance()).toBeLessThan(before);
    expect(bodies[index]).toMatchObject({ x: 500, y: 310 });
  });
});
