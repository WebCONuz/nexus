import { describe, expect, it } from "vitest";
import {
  convertDistances,
  formatDistance,
  formatLength,
  formatTemperature,
  parseKilometres,
  parseLightYears,
} from "./units";

/** Plain spaces, so that the expectations are readable. */
const plain = (text: string) => text.replaceAll("\u00a0", " ");

describe("units", () => {
  it("writes a distance in light years, parsecs or astronomical units", () => {
    expect(plain(formatDistance(27_000, "ly"))).toBe("27 000 yorugʻlik yili");
    expect(plain(formatDistance(27_000, "pc"))).toBe("8 280 parsek");
    expect(plain(formatDistance(27_000, "au", { short: true }))).toBe("1,71 mlrd a.b.");
  });

  it("converts the distances inside a text", () => {
    expect(plain(convertDistances("Masofa 53–55 mln yorugʻlik yili.", "pc"))).toBe(
      "Masofa 16,2 mln parsek – 16,9 mln parsek.",
    );
    expect(convertDistances("Diametri 12 756 km", "pc")).toBe("Diametri 12 756 km");
  });

  it("reads distances from a text", () => {
    expect(parseLightYears("≈2,5 mln yorugʻlik yili")).toBe(2_500_000);
    expect(parseKilometres("25,9 mlrd km")).toBe(25_900_000_000);
    expect(parseLightYears("nomaʼlum")).toBeUndefined();
  });

  it("writes kilometres and degrees Celsius", () => {
    expect(plain(formatLength(12_756))).toBe("12 756 km");
    expect(plain(formatLength(149_600_000))).toBe("149,6 mln km");
    expect(formatTemperature(-65)).toBe("−65 °C");
  });
});
