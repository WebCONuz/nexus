import { describe, expect, it } from "vitest";
import { anomalies, anomalySchema } from "@/entities/anomaly";
import { artifacts, artifactSchema } from "@/entities/artifact";
import {
  codexEntries,
  codexEntrySchema,
  getGraphNeighbours,
  getGraphNodeIds,
  knowledgeGraph,
  knowledgeGraphSchema,
} from "@/entities/codex-entry";
import {
  explorer,
  explorerSchema,
  signalTimeline,
  signalTimelineSchema,
} from "@/entities/explorer";
import { galaxies, galaxySchema } from "@/entities/galaxy";
import { moons, moonSchema } from "@/entities/moon";
import { getPlanetById, planets, planetSchema } from "@/entities/planet";
import { getStarSystemById, starSystems, starSystemSchema } from "@/entities/star-system";
import { catalog, getObjectById, getRelatedObjects, searchIndex } from ".";

const collections = [
  ["galaxy", galaxySchema, galaxies],
  ["star system", starSystemSchema, starSystems],
  ["planet", planetSchema, planets],
  ["moon", moonSchema, moons],
  ["anomaly", anomalySchema, anomalies],
  ["artifact", artifactSchema, artifacts],
  ["codex entry", codexEntrySchema, codexEntries],
] as const;

describe("seed data", () => {
  for (const [name, schema, records] of collections) {
    it.each(records.map((record) => [record.id, record] as const))(
      `${name} "%s" matches its schema`,
      (_id, record) => {
        expect(schema.safeParse(record).error).toBeUndefined();
      },
    );
  }

  it("has a valid explorer, signal timeline and knowledge graph", () => {
    expect(explorerSchema.safeParse(explorer).error).toBeUndefined();
    expect(signalTimelineSchema.safeParse(signalTimeline).error).toBeUndefined();
    expect(knowledgeGraphSchema.safeParse(knowledgeGraph).error).toBeUndefined();
  });

  it("uses each id once across catalogue and codex", () => {
    const ids = searchIndex.map((record) => record.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has no dangling references", () => {
    const known = new Set(searchIndex.map((record) => record.id));
    const references = [
      ...getGraphNodeIds(),
      ...catalog.flatMap((object) => ("relatedIds" in object ? object.relatedIds : [])),
      ...starSystems.flatMap(({ orbits }) => orbits.flatMap(({ planetId }) => planetId ?? [])),
      ...artifacts.flatMap(({ locationId }) => locationId ?? []),
    ];
    expect(references.filter((id) => !known.has(id))).toEqual([]);
    expect(planets.every((p) => !p.systemId || getStarSystemById(p.systemId))).toBe(true);
    expect(moons.every((moon) => getPlanetById(moon.planetId))).toBe(true);
  });
});

describe("catalogue selectors", () => {
  it("lists declared relations first and never the object itself", () => {
    const planet = getObjectById("aetherion-prime");
    if (!planet) throw new Error("seed data is missing Aetherion Prime");
    const related = getRelatedObjects(planet).map(({ id }) => id);
    expect(related).toEqual(["thalassa-4", "ilos", "halo-of-sirel", "lyra-vane"]);
  });

  it("reads the knowledge graph in both directions", () => {
    expect(getGraphNeighbours("the-quiet")).toEqual(["the-aether"]);
    expect(getGraphNeighbours("ilos").sort()).toEqual(["aetherion-prime", "monolith-of-vey"]);
  });
});
