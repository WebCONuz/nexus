import { describe, expect, it } from "vitest";
import { liveSignal, pulse, tracePath, waveY } from "./signal-wave";

const positions = Array.from({ length: 501 }, (_, index) => index / 500);

describe("signal waves", () => {
  it("stay within the drawing range", () => {
    for (const wave of [pulse, liveSignal(0), liveSignal(37.5)]) {
      for (const position of positions) expect(Math.abs(wave(position))).toBeLessThanOrEqual(1);
    }
  });

  it("is quiet at both ends of the pulse and loud in the burst", () => {
    const peak = (from: number, to: number) =>
      Math.max(...positions.filter((p) => p >= from && p <= to).map((p) => Math.abs(pulse(p))));
    expect(peak(0, 0.1)).toBeLessThan(0.06);
    expect(peak(0.5, 0.64)).toBeGreaterThan(0.85);
    expect(peak(0.97, 1)).toBeLessThan(0.06);
  });

  it("maps amplitude to a box, upwards", () => {
    expect(waveY(0, { height: 100 })).toBe(50);
    expect(waveY(1, { height: 100, inset: 4 })).toBe(4);
  });

  it("samples one point more than the number of segments", () => {
    const path = tracePath(() => 0, { width: 10, height: 2 }, 2);
    expect(path).toBe("M0.0 1.0L5.0 1.0L10.0 1.0");
  });
});
