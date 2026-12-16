// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { durations, easings, signalPeriod, stagger } from "./presets";

const css = readFileSync("design/tokens.css", "utf8");
const token = (name: string) => css.match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1];
const bezier = (points: readonly number[]) => `cubic-bezier(${points.join(", ")})`;

describe("motion presets", () => {
  it("match the design tokens", () => {
    expect(token("dur-fast")).toBe(`${durations.fast * 1000}ms`);
    expect(token("dur-base")).toBe(`${durations.base * 1000}ms`);
    expect(token("dur-slow")).toBe(`${durations.slow * 1000}ms`);
    expect(token("dur-camera")).toBe(`${durations.camera * 1000}ms`);
    expect(token("stagger")).toBe(`${stagger * 1000}ms`);
    expect(token("signal-period")).toBe(`${signalPeriod}s`);
    expect(token("ease-out")).toBe(bezier(easings.out));
    expect(token("ease-in-out")).toBe(bezier(easings.inOut));
    expect(token("ease-standard")).toBe(bezier(easings.standard));
  });
});
