import { describe, expect, it } from "vitest";
import { getSnapTarget } from "./bottom-sheet-snap";
import { getPageItems } from "./pagination-items";

describe("getPageItems", () => {
  it.each([
    [1, 1, [1]],
    [1, 992, [1, 2, "gap-end", 992]],
    [2, 4, [1, 2, 3, 4]],
    [5, 9, [1, "gap-start", 4, 5, 6, "gap-end", 9]],
  ])("page %i of %i", (page, pageCount, expected) => {
    const items = getPageItems(page, pageCount);
    expect(items).toEqual(expected);
  });
});

describe("getSnapTarget", () => {
  const drag = { offset: 0, velocity: 0, viewportHeight: 1000 };

  it("moves one step on a flick", () => {
    expect(getSnapTarget({ ...drag, from: "half", velocity: -900 })).toBe("full");
    expect(getSnapTarget({ ...drag, from: "half", velocity: 900 })).toBe("peek");
    expect(getSnapTarget({ ...drag, from: "peek", velocity: 900 })).toBe("closed");
  });

  it("settles on the nearest point after a slow drag", () => {
    expect(getSnapTarget({ ...drag, from: "half", offset: 60 })).toBe("half");
    expect(getSnapTarget({ ...drag, from: "half", offset: -300 })).toBe("full");
    expect(getSnapTarget({ ...drag, from: "half", offset: 480 })).toBe("closed");
  });
});
