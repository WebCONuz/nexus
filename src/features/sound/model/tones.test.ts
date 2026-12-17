import { describe, expect, it } from "vitest";
import { getTone, HOME_TONE } from "./tones";

const tone = (address: string) => {
  const { pathname, searchParams } = new URL(address, "https://nexus.test");
  return getTone(pathname, searchParams);
};

describe("getTone", () => {
  it("follows the galaxy of the open object", () => {
    const home = tone("/galaxy/somon-yoli");
    expect(tone("/planet/mars")).toBe(home);
    expect(tone("/universe?focus=mars")).toBe(home);
    expect(tone("/explore?object=sagittarius-a")).toBe(home);
    expect(tone("/galaxy/andromeda")).not.toBe(home);
  });

  it("falls back to the home tone", () => {
    expect(tone("/ensiklopediya/katta-portlash")).toBe(HOME_TONE);
    // It belongs to no galaxy of the atlas.
    expect(tone("/explore?object=oumuamua")).toBe(HOME_TONE);
    expect(tone("/")).toBe(HOME_TONE);
  });
});
