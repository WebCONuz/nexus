import { describe, expect, it } from "vitest";
import { content } from "@/shared/content";
import { capabilities, countFigure, nextMode, performanceFigures } from "./instrument";

describe("instrument", () => {
  it("cycles through every mode and back", () => {
    let mode = capabilities[0]!.mode;
    const seen = capabilities.map(() => (mode = nextMode(mode)));
    expect(new Set(seen).size).toBe(capabilities.length);
    expect(mode).toBe("universe");
  });

  it("counts every figure up to its text", () => {
    for (const { text } of performanceFigures) expect(countFigure(text, 1)).toBe(text);
    expect(countFigure("200 ming", 0.5)).toBe("100 ming");
    expect(countFigure("< 2,5 s", 0)).toBe("< 0,0 s");
  });

  it("gives the number of explanations that the glossary has", () => {
    expect(performanceFigures.at(-1)?.text).toBe(String(content.glossary.length));
  });
});
