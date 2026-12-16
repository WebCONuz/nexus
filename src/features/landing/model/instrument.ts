export type InstrumentMode = "universe" | "camera" | "data" | "access";

/** Each capability is a mode of the preview window, so the list demonstrates what it says. */
export const capabilities: readonly {
  mode: InstrumentMode;
  title: string;
  description: string;
}[] = [
  {
    mode: "universe",
    title: "Real-time universe",
    description: "React Three Fiber scenes with up to 200K instanced stars and custom shaders.",
  },
  {
    mode: "camera",
    title: "Cinematic camera",
    description: "GSAP-driven camera rigs — galaxy dives, planet focus, orbit locks.",
  },
  {
    mode: "data",
    title: "Living data",
    description: "Every object, coordinate and metric is queryable, filterable, savable.",
  },
  {
    mode: "access",
    title: "Accessible by design",
    description: "Reduced-motion mode, full keyboard control, AA-contrast HUD.",
  },
];

export function nextMode(mode: InstrumentMode): InstrumentMode {
  const index = capabilities.findIndex((capability) => capability.mode === mode);
  return capabilities[(index + 1) % capabilities.length]?.mode ?? mode;
}

export interface PerformanceFigure {
  /** Counted up from zero. */
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label: string;
}

export const performanceFigures: readonly PerformanceFigure[] = [
  { value: 200, suffix: "K", label: "stars at most · instanced" },
  { value: 60, suffix: " fps", label: "target on mid-range GPUs" },
  { value: 2.5, decimals: 1, prefix: "< ", suffix: " s", label: "target for the largest paint" },
  { value: 4, label: "galaxies · generated in code" },
];

export const formatFigure = (
  { value, decimals = 0, prefix = "", suffix = "" }: PerformanceFigure,
  progress = 1,
): string => `${prefix}${(value * progress).toFixed(decimals)}${suffix}`;
