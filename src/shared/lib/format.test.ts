import { describe, expect, it } from "vitest";
import { cn } from "./cn";
import { formatCoordinates, formatNumber, toRoman } from "./format";

describe("formatters", () => {
  it("formats numbers with separators and a true minus", () => {
    expect(formatNumber(18140)).toBe("18,140");
    expect(formatNumber(-12)).toBe("−12");
  });

  it("formats full and compact coordinates", () => {
    const coordinates = { sector: "AE-04", ra: "21h 14m 08s", dec: "+34° 12′ 51″" };
    expect(formatCoordinates(coordinates)).toBe("AE-04 · 21h 14m 08s · +34° 12′ 51″");
    expect(formatCoordinates(coordinates, { compact: true })).toBe("AE-04 · 21h 14m");
    expect(formatCoordinates({ sector: "??" })).toBe("??");
  });

  it("writes Roman numerals", () => {
    expect(toRoman(4)).toBe("IV");
    expect(() => toRoman(0)).toThrow(RangeError);
  });
});

describe("cn", () => {
  it("merges custom type styles without dropping colours", () => {
    expect(cn("type-h1 text-ink", "type-h2")).toBe("text-ink type-h2");
    expect(cn("duration-fast", "duration-slow")).toBe("duration-slow");
  });
});
