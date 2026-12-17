import { describe, expect, it } from "vitest";
import { content } from "@/shared/content";
import { getBrightness, getPeakGHz, getSpectrumPath, getSpectrumPoint } from "./spectrum";

const { temperatureK, peakGHz, xMaxGHz } = content.landing.firstSignal.spectrum;
const box = { width: 600, height: 100, top: 10 };

describe("black-body spectrum", () => {
  it("peaks at the frequency that the texts give", () => {
    expect(getPeakGHz(temperatureK)).toBeCloseTo(peakGHz, 1);
    expect(getBrightness(peakGHz, temperatureK)).toBeCloseTo(1, 5);
  });

  it("falls on both sides of the peak, and starts at zero", () => {
    expect(getBrightness(0, temperatureK)).toBe(0);
    expect(getBrightness(60, temperatureK)).toBeLessThan(0.5);
    // Known ratio: at 600 GHz about two percent of the peak is left.
    expect(getBrightness(600, temperatureK)).toBeGreaterThan(0.01);
    expect(getBrightness(600, temperatureK)).toBeLessThan(0.03);
  });

  it("fills its box", () => {
    expect(getSpectrumPoint(peakGHz, temperatureK, xMaxGHz, box).y).toBeCloseTo(10, 2);
    const path = getSpectrumPath(temperatureK, xMaxGHz, box);
    expect(path.startsWith("M0.0 100.0")).toBe(true);
    expect(path.match(/L/g)).toHaveLength(120);
  });
});
