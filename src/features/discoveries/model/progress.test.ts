import { describe, expect, it } from "vitest";
import { getAchievements, getCoverage, getJourneyStats } from "./progress";
import type { ActionLog } from "./store";

const visit = (...ids: string[]): ActionLog => ids.map((id) => ({ action: "visited", id, at: 1 }));
const journey = (log: ActionLog, patch = {}) => ({
  log,
  viewCount: 0,
  signalRead: false,
  ...patch,
});
const opened = (log: ActionLog, patch = {}) =>
  getAchievements(journey(log, patch))
    .filter(({ unlocked }) => unlocked)
    .map(({ id }) => id);

describe("achievements", () => {
  it("are all closed at the start", () => {
    expect(opened([])).toEqual([]);
    expect(getAchievements(journey([]))).toHaveLength(8);
  });

  it("open when their rule is met", () => {
    expect(opened(visit("somon-yoli"))).toEqual(["birinchi-qadam"]);
    expect(opened(visit("sagittarius-a"))).toEqual(["gorizont-ortida"]);
    expect(opened(visit("voyager-1", "oumuamua"))).toEqual(["yulduzlararo"]);
    expect(opened(visit("mirzo-ulugbek"), { viewCount: 50, signalRead: true })).toEqual([
      "yulduz-sayyohi",
      "signal-tinglovchi",
      "ulugbek-izdoshi",
    ]);
  });

  it("show how far the others are", () => {
    const progress = Object.fromEntries(
      getAchievements(journey(visit("yer", "mars", "somon-yoli"), { viewCount: 20 })).map(
        (achievement) => [achievement.id, achievement.progress],
      ),
    );
    expect(progress).toMatchObject({
      "sayyoralar-ovchisi": 25,
      kartograf: 25,
      "yulduz-sayyohi": 40,
    });
  });

  it("ignore what was saved but never opened", () => {
    expect(opened([{ action: "saved", id: "somon-yoli", at: 1 }])).toEqual([]);
  });
});

describe("totals", () => {
  it("count the log and the collection", () => {
    const saved = [
      { id: "voyager-1", savedAt: 1 },
      { id: "yer", savedAt: 1 },
    ];
    const log = visit("yer", "andromeda", "relikt-nurlanish");
    expect(getJourneyStats({ log, saved })).toEqual({
      saved: 2,
      galaxies: 1,
      galaxyCount: 4,
      planets: 1,
      planetCount: 8,
      artifacts: 1,
      articles: 1,
    });
  });

  it("give each galaxy its own share", () => {
    const { overall, byGalaxy } = getCoverage({ log: visit("andromeda") });
    expect(byGalaxy.andromeda).toBe(100);
    expect(byGalaxy["somon-yoli"]).toBe(0);
    expect(overall).toBeGreaterThan(0);
    expect(overall).toBeLessThan(100);
  });
});
