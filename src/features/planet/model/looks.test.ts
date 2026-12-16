// @vitest-environment node
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { planets } from "@/entities/planet";
import { getPlanetLook, getPlanetStill, planetLayers } from "./looks";

describe.each(planets.map(({ id, hasRings }) => ({ id, hasRings })))("$id", ({ id, hasRings }) => {
  const { textures } = getPlanetLook(id);

  it("has every texture and still on disk", () => {
    const files = [
      ...Object.values(textures),
      ...planetLayers.flatMap((layer) => getPlanetStill(id, layer) ?? []),
    ];
    expect(files.filter((file) => !existsSync(`public${file}`))).toEqual([]);
  });

  it("wears rings only when the record says so", () => {
    expect(Boolean(textures.rings)).toBe(hasRings);
  });
});
