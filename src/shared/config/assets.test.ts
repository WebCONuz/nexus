// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { assets, getCommonsUrl, getEntityArtwork } from "./assets";

const manifest = new Map(
  readFileSync("design/ASSETS.md", "utf8")
    .split("\n")
    .filter((line) => line.startsWith("| `"))
    .map((line) => {
      const cells = line.split("|").map((cell) => cell.trim());
      const key = cells[1]?.replaceAll("`", "") ?? "";
      const url = cells[3]?.slice(cells[3].indexOf("](") + 2, -1) ?? "";
      return [key, { url, licence: cells[5], credit: cells[6] }] as const;
    }),
);

describe("asset manifest", () => {
  it("lists exactly the files in design/ASSETS.md", () => {
    expect(Object.keys(assets).sort()).toEqual([...manifest.keys()].sort());
  });

  it.each(Object.entries(assets))("%s matches its source, licence and credit", (key, asset) => {
    const row = manifest.get(key);
    expect(decodeURIComponent(getCommonsUrl(asset))).toBe(decodeURIComponent(row?.url ?? ""));
    expect(asset.licence).toBe(row?.licence);
    expect(asset.credit).toBe(row?.credit);
  });

  it("falls back to the galaxy artwork", () => {
    expect(getEntityArtwork("tessaly", "aetherion").src).toBe("/assets/galaxies/aeth.webp");
  });
});
