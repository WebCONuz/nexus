import { describe, expect, it } from "vitest";
import { getTone, HOME_TONE } from "./tones";

const tone = (address: string) => {
  const { pathname, searchParams } = new URL(address, "https://nexus.test");
  return getTone(pathname, searchParams);
};

describe("getTone", () => {
  it("follows the galaxy of the open object", () => {
    const umbra = tone("/galaxy/umbra");
    expect(tone("/planet/cinder-reach")).toBe(umbra);
    expect(tone("/universe?focus=cinder-reach")).toBe(umbra);
    expect(tone("/explore?object=the-hollow-eye")).toBe(umbra);
    expect(tone("/galaxy/aetherion")).not.toBe(umbra);
  });

  it("falls back to the home tone", () => {
    expect(tone("/codex/the-quiet")).toBe(HOME_TONE);
    expect(tone("/")).toBe(HOME_TONE);
  });
});
