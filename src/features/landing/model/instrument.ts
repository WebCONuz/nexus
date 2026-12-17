import { content } from "@/shared/content";

export type InstrumentMode = "universe" | "camera" | "data" | "access";

const { features, stats } = content.landing.instrument;

const modes: readonly InstrumentMode[] = ["universe", "camera", "data", "access"];

/** Each capability is a mode of the preview window, so the list demonstrates what it says. */
export const capabilities: readonly {
  mode: InstrumentMode;
  title: string;
  description: string;
}[] = modes.map((mode, index) => {
  const [title, description] = features[index] ?? [mode, ""];
  return { mode, title, description };
});

export function nextMode(mode: InstrumentMode): InstrumentMode {
  return modes[(modes.indexOf(mode) + 1) % modes.length] ?? mode;
}

/** "< 2,5 s" with its label. The number counts up from zero. */
export const performanceFigures = stats.map(([text, label]) => ({ text, label }));

/** The text with its number at a point of the count, from 0 to 1. */
export function countFigure(text: string, progress: number): string {
  return text.replace(/\d+(?:,(\d+))?/, (figure, decimals: string | undefined) =>
    (Number(figure.replace(",", ".")) * progress).toFixed(decimals?.length ?? 0).replace(".", ","),
  );
}
