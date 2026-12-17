import { describe, expect, it } from "vitest";
import { formatLength, formatTemperature } from "./units";

describe("units", () => {
  it("writes lengths in kilometres or miles", () => {
    expect(formatLength(18140, "metric")).toBe("18,140 km");
    expect(formatLength(18140, "imperial")).toBe("11,272 mi");
    expect(formatLength(24_600_000, "metric")).toBe("24.6 M km");
    expect(formatLength(24_600_000, "imperial")).toBe("15.3 M mi");
  });

  it("writes temperatures in Celsius or Fahrenheit", () => {
    expect(formatTemperature(-57.5, "metric")).toBe("−57.5 °C");
    expect(formatTemperature(-12, "imperial")).toBe("10 °F");
    expect(formatTemperature(-18, "imperial")).toBe("0 °F");
  });
});
