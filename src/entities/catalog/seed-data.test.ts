import { describe, expect, it } from "vitest";
import {
  articles,
  articleSchema,
  getGraphNeighbours,
  getGraphNodeIds,
  knowledgeGraph,
  knowledgeGraphSchema,
} from "@/entities/article";
import { skyObjects, skyObjectSchema } from "@/entities/deep-sky";
import { explorer, explorerSchema } from "@/entities/explorer";
import { galaxies, galaxySchema } from "@/entities/galaxy";
import { planets, planetSchema } from "@/entities/planet";
import { getStarSystemById, starSystems, starSystemSchema } from "@/entities/star-system";
import { assets } from "@/shared/config/assets";
import { content } from "@/shared/content";
import { legacyRedirects } from "../../../legacy-routes";
import { catalog, getObjectById, getRelatedObjects, listedObjects, searchIndex } from ".";

const collections = [
  ["galaxy", galaxySchema, galaxies],
  ["star system", starSystemSchema, starSystems],
  ["planet", planetSchema, planets],
  ["object", skyObjectSchema, skyObjects],
  ["article", articleSchema, articles],
] as const;

describe("seed data", () => {
  for (const [name, schema, records] of collections) {
    it.each(records.map(({ id }) => id))(`${name} "%s" matches its schema`, (id) => {
      const record = records.find((candidate) => candidate.id === id);
      expect(schema.safeParse(record).error).toBeUndefined();
    });
  }

  it("has a valid explorer and knowledge graph", () => {
    expect(explorerSchema.safeParse(explorer).error).toBeUndefined();
    expect(knowledgeGraphSchema.safeParse(knowledgeGraph).error).toBeUndefined();
    expect(explorer.achievements).toHaveLength(content.achievements.length);
  });

  it("uses each id once across catalogue and encyclopedia", () => {
    const ids = searchIndex.map((record) => record.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("lists every record of the content file", () => {
    expect(listedObjects.map(({ id }) => id).sort()).toEqual(
      content.catalog.map(({ id }) => id).sort(),
    );
  });

  it("has no dangling references", () => {
    const known = new Set(searchIndex.map((record) => record.id));
    const references = [
      ...getGraphNodeIds(),
      ...catalog.flatMap(({ relatedIds }) => relatedIds),
      ...starSystems.flatMap(({ orbits }) => orbits.map(({ planetId }) => planetId)),
    ];
    expect(references.filter((id) => !known.has(id))).toEqual([]);
    expect(planets.every(({ systemId }) => getStarSystemById(systemId))).toBe(true);
  });

  it("has a picture for every record", () => {
    const pictures = [...catalog, ...articles].map(({ image }) => image);
    expect(pictures.filter((image) => !(image in assets))).toEqual([]);
  });
});

describe("catalogue selectors", () => {
  it("lists declared relations first and never the object itself", () => {
    const system = getObjectById("quyosh-tizimi");
    if (!system) throw new Error("seed data is missing the Solar System");
    const related = getRelatedObjects(system).map(({ id }) => id);
    expect(related).toEqual(["yer", "saturn", "somon-yoli", "voyager-1"]);
  });

  it("reads the knowledge graph in both directions", () => {
    for (const id of getGraphNodeIds()) {
      for (const neighbour of getGraphNeighbours(id)) {
        expect(getGraphNeighbours(neighbour)).toContain(id);
      }
    }
  });
});

describe("addresses of the first version", () => {
  it.each(legacyRedirects.map(({ destination }) => destination))("%s leads to a record", (path) => {
    const id = path.split(/[/=]/).at(-1);
    const isList = path === "/ensiklopediya";
    expect(isList || searchIndex.some((record) => record.id === id)).toBe(true);
  });
});
