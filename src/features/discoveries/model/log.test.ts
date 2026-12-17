import { describe, expect, it } from "vitest";
import { describeLog } from "./log";

describe("mission log", () => {
  it("describes objects and articles with a link, and skips unknown ids", () => {
    const entries = describeLog([
      { action: "saved", id: "mars", at: 4 },
      { action: "visited", id: "katta-portlash", at: 3 },
      { action: "visited", id: "gone-from-the-catalogue", at: 2 },
      { action: "visited", id: "sagittarius-a", at: 1 },
    ]);
    expect(entries.map(({ title, href }) => [title, href])).toEqual([
      ["Saqlandi: Mars", "/planet/mars"],
      ["Maqola oʻqildi: Katta portlash", "/ensiklopediya/katta-portlash"],
      ["Ochildi: Sagittarius A*", "/explore?object=sagittarius-a"],
    ]);
  });
});
