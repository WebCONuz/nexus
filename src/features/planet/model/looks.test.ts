// @vitest-environment node
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getPlanetLook, planets } from "@/entities/planet";
import { getPlanetLayers, getPlanetStill } from "./looks";

describe.each(planets.map(({ id }) => ({ id })))("$id", ({ id }) => {
  const { textures } = getPlanetLook(id);

  it("has every texture and still on disk", () => {
    const files = [
      ...Object.values(textures),
      ...getPlanetLayers(id).flatMap((layer) => getPlanetStill(id, layer) ?? []),
    ];
    expect(files.filter((file) => !existsSync(`public${file}`))).toEqual([]);
  });

  it("wears rings only where they are bright enough to see", () => {
    expect(Boolean(textures.rings)).toBe(id === "saturn");
  });
});
