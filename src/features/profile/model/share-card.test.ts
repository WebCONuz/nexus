import { describe, expect, it } from "vitest";
import { fitText } from "./share-card";

describe("fitText", () => {
  it("leaves a short text alone and shortens a long one", () => {
    const measure = (text: string) => text.length;
    expect(fitText("Oy", 4, measure)).toBe("Oy");
    expect(fitText("Sayyoh Aziza", 8, measure)).toBe("Sayyoh…");
  });
});
