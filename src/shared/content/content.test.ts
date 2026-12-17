// @vitest-environment node
import { globSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (pattern: string, exclude: RegExp) =>
  globSync(pattern)
    .map((path) => path.replaceAll("\\", "/"))
    .filter((path) => !exclude.test(path))
    .map((path) => ({ path, text: readFileSync(path, "utf8") }));

const findAll = (files: ReturnType<typeof read>, pattern: RegExp) =>
  files.flatMap(({ path, text }) =>
    [...text.matchAll(pattern)].map(({ 0: match, index }) => {
      const line = text.slice(0, index).split("\n").length;
      return `${path}:${line} ${match}`;
    }),
  );

describe("Uzbek spelling", () => {
  const files = [
    ...read("src/shared/content/uz*.ts", /\.test\./),
    ...read("src/shared/i18n/messages/uz/*.ts", /\.test\./),
  ];

  it("has texts to check", () => {
    expect(files.length).toBeGreaterThan(10);
  });

  it("writes oʻ and gʻ with U+02BB and the tutuq belgisi with U+02BC", () => {
    expect(findAll(files, /\p{L}['’‘´]\p{L}*|\p{L}+`\p{L}+/gu)).toEqual([]);
  });

  it("uses U+02BB only in oʻ, gʻ and the name ʻOumuamua", () => {
    expect(findAll(files, /(?<![og(])ʻ(?!oumuamua)/giu)).toEqual([]);
  });

  it("has no decimal points", () => {
    expect(findAll(files, /"[^"\n]*(?<![\d.\w/-])\d+\.\d+(?![\d.])[^"\n]*"/gu)).toEqual([]);
  });
});

describe("the invented universe", () => {
  const names =
    "Aetherion|Veloris|Umbra|Lyra-Vane|Thalassa-4|Seraph-9|Cinder Reach|Halcyon|Ilos|Hollow Eye|Vey Shard|Monolith of Vey|Kaelith|Halo of Sirel|Wheel of Oran|Kepler-Vane|NX-0001|The Aether|Explorer Vann|Cycle \\d{4}";

  it("has left no names in the code", () => {
    const files = read("src/**/*.{ts,tsx,css,txt}", /content\.test\.ts$/);
    // The colour tokens of design/tokens.css keep their names.
    expect(findAll(files, new RegExp(`(?<!--nx-)\\b(?:${names})\\b`, "gi"))).toEqual([]);
  });
});
