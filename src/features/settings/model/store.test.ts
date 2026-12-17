import { beforeEach, describe, expect, it } from "vitest";
import { getDragSpeed } from "./selectors";
import { defaultSettings, settingsSchema, useSettingsStore } from "./store";

const KEY = "nexus.settings";

describe("settings store", () => {
  beforeEach(() => useSettingsStore.getState().reset());

  it("starts from valid defaults", () => {
    expect(settingsSchema.safeParse(defaultSettings).success).toBe(true);
  });

  it("persists a change without persisting the actions", () => {
    useSettingsStore.getState().update({ renderQuality: "low", starCount: 20_000 });
    const stored = JSON.parse(localStorage.getItem(KEY) ?? "{}") as { state: object };
    expect(stored.state).toEqual({ ...defaultSettings, renderQuality: "low", starCount: 20_000 });
  });

  it("turns the camera settings into one signed speed", () => {
    expect(getDragSpeed(defaultSettings)).toBe(1);
    expect(getDragSpeed({ ...defaultSettings, dragSpeed: 50, invertDrag: true })).toBe(-0.5);
  });

  it("keeps the settings of the first edition, without its units", async () => {
    const state = { starCount: 20_000, units: "imperial", language: "en" };
    localStorage.setItem(KEY, JSON.stringify({ version: 1, state }));
    await useSettingsStore.persist.rehydrate();
    expect(useSettingsStore.getState()).toMatchObject({ starCount: 20_000, units: "ly" });
  });

  it("ignores stored values that fail validation", async () => {
    localStorage.setItem(KEY, JSON.stringify({ version: 2, state: { starCount: 9e9 } }));
    await useSettingsStore.persist.rehydrate();
    expect(useSettingsStore.getState().starCount).toBe(defaultSettings.starCount);
  });
});
