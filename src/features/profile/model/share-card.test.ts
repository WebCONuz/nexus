import { describe, expect, it } from "vitest";
import { fitText } from "./share-card";

describe("fitText", () => {
  it("leaves a short text alone and shortens a long one", () => {
    const measure = (text: string) => text.length;
    expect(fitText("Oran", 4, measure)).toBe("Oran");
    expect(fitText("Explorer Vann", 10, measure)).toBe("Explorer…");
  });
});
