import { describe, expect, it } from "vitest";
import { capabilities, formatFigure, nextMode, performanceFigures } from "./instrument";

describe("instrument", () => {
  it("cycles through every mode and back", () => {
    let mode = capabilities[0]!.mode;
    const seen = capabilities.map(() => (mode = nextMode(mode)));
    expect(new Set(seen).size).toBe(capabilities.length);
    expect(mode).toBe("universe");
  });

  it("formats figures at any point of the count", () => {
    expect(performanceFigures.map((figure) => formatFigure(figure))).toEqual([
      "200K",
      "60 fps",
      "< 2.5 s",
      "4",
    ]);
    expect(formatFigure(performanceFigures[0]!, 0.5)).toBe("100K");
  });
});
