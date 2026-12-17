import { beforeEach, describe, expect, it } from "vitest";
import { getMilestone, getReachedIds, type Progress } from "./notices";
import { useNotificationsStore } from "./store";

const start: Progress = { savedCount: 0, visitedIds: [], profileEdited: false };

describe("milestones", () => {
  it("starts without any", () => {
    expect(getReachedIds(start)).toEqual([]);
  });

  it("counts saved objects and an edited profile", () => {
    expect(getReachedIds({ ...start, savedCount: 1 })).toEqual(["first-save"]);
    expect(getReachedIds({ ...start, savedCount: 5, profileEdited: true })).toEqual([
      "first-save",
      "five-saves",
      "new-identity",
    ]);
  });

  it("reads visits through the catalogue and the Codex", () => {
    expect(getReachedIds({ ...start, visitedIds: ["the-hollow-eye"] })).toEqual([
      "restricted-zone",
    ]);
    expect(
      getReachedIds({ ...start, visitedIds: ["aetherion", "veloris", "umbra", "unknown"] }),
    ).toContain("every-galaxy");
    const entries = ["the-quiet", "the-aether", "lensing-navigation"];
    expect(getReachedIds({ ...start, visitedIds: entries })).toEqual(["three-entries"]);
    expect(getReachedIds({ ...start, visitedIds: [...entries.slice(1), "ilos"] })).toEqual([]);
  });
});

describe("notifications store", () => {
  beforeEach(() => useNotificationsStore.setState({ raised: [], readIds: [] }));

  it("raises a milestone once, newest first", () => {
    const { raise } = useNotificationsStore.getState();
    raise(["first-save"]);
    raise(["first-save", "new-identity"]);
    const { raised } = useNotificationsStore.getState();
    expect(raised.map(({ id }) => id)).toEqual(["new-identity", "first-save"]);
    expect(raised.every(({ id }) => getMilestone(id))).toBe(true);
  });

  it("leaves what is raised after reading unread", () => {
    const { raise, markAllRead, markRead } = useNotificationsStore.getState();
    markRead("new-signal");
    markRead("new-signal");
    expect(useNotificationsStore.getState().readIds).toEqual(["new-signal"]);
    raise(["first-save"]);
    markAllRead();
    raise(["five-saves"]);
    const { readIds } = useNotificationsStore.getState();
    expect(readIds).toContain("first-save");
    expect(readIds).not.toContain("five-saves");
  });
});
