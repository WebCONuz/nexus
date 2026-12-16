import { describe, expect, it } from "vitest";
import { isActive, mainNavigation, tabNavigation } from "./navigation";

const active = (pathname: string) =>
  mainNavigation.filter((item) => isActive(item, pathname)).map(({ label }) => label);

describe("isActive", () => {
  it("highlights Explore on detail pages", () => {
    expect(active("/planet/aetherion-prime")).toEqual(["Explore"]);
    expect(active("/universe")).toEqual(["Universe"]);
    expect(active("/")).toEqual([]);
  });

  it("maps settings to the Profile tab", () => {
    const tabs = tabNavigation.filter((item) => isActive(item, "/settings"));
    expect(tabs.map(({ label }) => label)).toEqual(["Profile"]);
  });
});
