import { describe, expect, it } from "vitest";
import { describeLog } from "./log";

describe("mission log", () => {
  it("describes objects and Codex entries with a link, and skips unknown ids", () => {
    const entries = describeLog([
      { action: "saved", id: "seraph-9", at: 4 },
      { action: "visited", id: "the-quiet", at: 3 },
      { action: "visited", id: "gone-from-the-catalogue", at: 2 },
      { action: "visited", id: "the-hollow-eye", at: 1 },
    ]);
    expect(entries.map(({ title, href }) => [title, href])).toEqual([
      ["Saved to the archive — Seraph-9", "/planet/seraph-9"],
      ["Codex entry opened — The Quiet", "/codex/the-quiet"],
      ["Anomaly visited — The Hollow Eye", "/explore?object=the-hollow-eye"],
    ]);
  });
});
