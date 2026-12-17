// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { assets, getAsset, getCommonsUrl } from "./assets";

const manifest = new Map(
  readFileSync("design/ASSETS.md", "utf8")
    .split("\n")
    .filter((line) => line.startsWith("| `"))
    .map((line) => {
      const cells = line.split("|").map((cell) => cell.trim());
      const key = cells[1]?.replaceAll("`", "") ?? "";
      return [key, { file: cells[3], licence: cells[5], credit: cells[6] }] as const;
    }),
);

describe("asset manifest", () => {
  it("lists exactly the files in design/ASSETS.md", () => {
    expect(Object.keys(assets).sort()).toEqual([...manifest.keys()].sort());
  });

  it.each(Object.entries(assets))("%s matches its source, licence and credit", (key, asset) => {
    const row = manifest.get(key);
    expect(asset.commonsFile).toBe(row?.file);
    expect(asset.licence).toBe(row?.licence);
    expect(asset.credit).toBe(row?.credit);
  });

  it("links to the original and serves the local copy", () => {
    expect(getCommonsUrl(assets.mars)).toBe(
      "https://commons.wikimedia.org/wiki/File:OSIRIS_Mars_true_color.jpg",
    );
    expect(getAsset("sgra")).toMatchObject({
      src: "/assets/objects/sgra.webp",
      fit: "contain",
    });
  });
});
