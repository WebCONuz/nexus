import { beforeEach, describe, expect, it } from "vitest";
import { getMilestone, getReachedIds, type Progress } from "./notices";
import { useNotificationsStore } from "./store";

const start: Progress = {
  savedCount: 0,
  articleCount: 0,
  profileEdited: false,
  achievementIds: [],
};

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

  it("counts read articles and opened achievements", () => {
    expect(getReachedIds({ ...start, articleCount: 2 })).toEqual([]);
    expect(getReachedIds({ ...start, articleCount: 3 })).toEqual(["three-articles"]);
    expect(getReachedIds({ ...start, achievementIds: ["kartograf"] })).toEqual(["kartograf"]);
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
    markRead("ekzosayyoralar");
    markRead("ekzosayyoralar");
    expect(useNotificationsStore.getState().readIds).toEqual(["ekzosayyoralar"]);
    raise(["first-save"]);
    markAllRead();
    raise(["five-saves"]);
    const { readIds } = useNotificationsStore.getState();
    expect(readIds).toContain("first-save");
    expect(readIds).not.toContain("five-saves");
  });
});
