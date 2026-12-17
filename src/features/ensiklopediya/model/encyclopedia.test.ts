import { describe, expect, it } from "vitest";
import { articleCategories, articles } from "@/entities/article";
import { countConnections, getGraphNode, graphEdges, graphNodes } from "./graph";
import {
  defaultQuery,
  getEncyclopediaHref,
  parseQuery,
  queryArticles,
  type EncyclopediaQuery,
} from "./query";
import { boxes, settled, stepBodies, type BoxName } from "./simulation";

const ids = (patch: Partial<EncyclopediaQuery>) =>
  queryArticles({ ...defaultQuery, ...patch }).map(({ id }) => id);

describe("queryArticles", () => {
  it("starts with the featured article", () => {
    expect(ids({})).toHaveLength(articles.length);
    expect(ids({})[0]).toBe("mirzo-ulugbek");
  });

  it("has an article in every category but one", () => {
    const empty = articleCategories.filter(({ id }) => ids({ category: id }).length === 0);
    expect(empty.length).toBeLessThanOrEqual(1);
  });

  it("finds articles with any apostrophe, or none", () => {
    expect(ids({ q: "ulug'bek" })[0]).toBe("mirzo-ulugbek");
    expect(ids({ q: "ulugbek" })[0]).toBe("mirzo-ulugbek");
    expect(ids({ q: "Zefirion" })).toEqual([]);
  });
});

describe("address", () => {
  it("survives a round trip and drops what it cannot read", () => {
    expect(getEncyclopediaHref(defaultQuery)).toBe("/ensiklopediya");
    const query: EncyclopediaQuery = { q: "a & b", category: "event", sort: "title", node: "oy" };
    expect(parseQuery(getEncyclopediaHref(query).split("?")[1]!)).toEqual(query);
    expect(parseQuery("?node=zefirion&sort=best&category=event")).toEqual({
      ...defaultQuery,
      category: "event",
    });
  });
});

describe("graph", () => {
  it("holds every connection once", () => {
    const degrees = graphNodes.reduce((sum, { neighbourIds }) => sum + neighbourIds.length, 0);
    expect(graphEdges).toHaveLength(degrees / 2);
  });

  it("counts direct and indirect connections", () => {
    const { direct, indirect } = countConnections(getGraphNode("oltin-plastinka"));
    expect(direct).toBe(3);
    expect(indirect).toBeGreaterThan(direct);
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
    const index = graphNodes.findIndex(({ id }) => id === "yer");
    const follower = graphNodes.findIndex(({ id }) => id === "venera");
    Object.assign(bodies[index]!, { x: 500, y: 310, held: true });
    const distance = () =>
      Math.hypot(bodies[follower]!.x - bodies[index]!.x, bodies[follower]!.y - bodies[index]!.y);
    const before = distance();
    for (let step = 0; step < 60; step++) stepBodies(bodies, boxes.wide, 0.6);
    expect(distance()).toBeLessThan(before);
    expect(bodies[index]).toMatchObject({ x: 500, y: 310 });
  });
});
