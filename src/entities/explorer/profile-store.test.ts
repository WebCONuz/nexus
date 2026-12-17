import { beforeEach, describe, expect, it } from "vitest";
import { defaultProfile, profileSchema, useProfileStore } from "./profile-store";

const KEY = "nexus.profile";

describe("profile store", () => {
  beforeEach(() => useProfileStore.getState().update(defaultProfile));

  it("trims a name and turns down an empty or a long one", () => {
    expect(profileSchema.parse({ ...defaultProfile, name: "  Aziza  " }).name).toBe("Aziza");
    expect(profileSchema.safeParse({ ...defaultProfile, name: "   " }).success).toBe(false);
    expect(profileSchema.safeParse({ ...defaultProfile, name: "x".repeat(25) }).success).toBe(
      false,
    );
  });

  it("restores a stored profile and ignores a broken one", async () => {
    const state = { name: "Nodira", motto: "", avatar: "mars" };
    localStorage.setItem(KEY, JSON.stringify({ version: 1, state }));
    await useProfileStore.persist.rehydrate();
    expect(useProfileStore.getState()).toMatchObject(state);

    useProfileStore.getState().update(defaultProfile);
    localStorage.setItem(KEY, JSON.stringify({ version: 1, state: { ...state, avatar: "me" } }));
    await useProfileStore.persist.rehydrate();
    expect(useProfileStore.getState()).toMatchObject(defaultProfile);
  });
});
